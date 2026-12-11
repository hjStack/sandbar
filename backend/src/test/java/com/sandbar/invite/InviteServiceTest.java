package com.sandbar.invite;

import com.sandbar.saju.SajuConfig;
import com.sandbar.saju.domain.BirthInput;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.engine.ChartCalculator;
import com.sandbar.saju.engine.MatchCalculator;
import com.sandbar.saju.engine.MatchCalculator.MatchResult;
import jakarta.persistence.PersistenceException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * 실제 PostgreSQL(Testcontainers)로 저장·조회를 검증한다. Docker 가 켜져 있어야 한다.
 * Supabase 와 같은 Postgres 라서 H2 보다 실제 동작에 가깝다.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers
@Import({InviteService.class, InviteIdGenerator.class, ChartCalculator.class, MatchCalculator.class,
        SajuConfig.class, InviteServiceTest.ClockConfig.class})
class InviteServiceTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17");

    @Autowired InviteService service;
    @Autowired MatchInviteRepository repository;
    @Autowired ChartCalculator chartCalculator;
    @Autowired MatchCalculator matchCalculator;
    @Autowired TestEntityManager em;
    @Autowired MutableClock clock;

    private static BirthInput birth(int y, int m, int d, Integer h, Integer mi, Gender g) {
        return new BirthInput(y, m, d, false, false, h, mi, null, g);
    }

    private static final BirthInput ME = birth(1995, 3, 15, 14, 30, Gender.FEMALE);
    private static final BirthInput PARTNER = birth(1994, 7, 2, null, null, Gender.MALE);

    @Test
    void 만들면_생년월일_없이_네_기둥만_저장() {
        String id = service.create(ME, "민지").getId();
        em.flush();
        em.clear();

        Object pillars = em.getEntityManager()
                .createNativeQuery("select owner_pillars from match_invite where id = ?1")
                .setParameter(1, id).getSingleResult();
        assertThat(pillars).isEqualTo("乙亥 己卯 乙巳 癸未");

        @SuppressWarnings("unchecked")
        List<String> columns = em.getEntityManager()
                .createNativeQuery("select column_name from information_schema.columns where table_name = 'match_invite'")
                .getResultList();
        assertThat(columns).noneMatch(c -> c.contains("birth") || c.contains("year") || c.contains("month")
                || c.contains("day") || c.contains("hour"));
    }

    @Test
    void 시간_모름도_저장_복원() {
        BirthInput noTime = birth(1995, 3, 15, null, null, null);
        String id = service.create(noTime, null).getId();
        em.flush();
        em.clear();

        Chart restored = service.get(id).getOwnerChart();
        Chart expected = chartCalculator.calculate(noTime);
        assertThat(restored.hour()).isNull();
        assertThat(restored.gender()).isNull();
        assertThat(restored.day()).isEqualTo(expected.day());
        assertThat(restored.year()).isEqualTo(expected.year());
    }

    @Test
    void 없는_링크() {
        assertThatThrownBy(() -> service.get("nope")).isInstanceOf(InviteException.NotFound.class);
    }

    @Test
    void 수락하면_결과가_저장되고_다시_수락은_불가() {
        String id = service.create(ME, "민지").getId();
        MatchResult result = service.accept(id, PARTNER);
        em.flush();
        em.clear();

        MatchInvite saved = service.get(id);
        assertThat(saved.isCompleted()).isTrue();
        assertThat(saved.getScore()).isEqualTo(result.score());
        assertThat(saved.getMatchTags()).isEqualTo(result.tags());
        assertThat(result).isEqualTo(matchCalculator.match(chartCalculator.calculate(ME), chartCalculator.calculate(PARTNER)));

        assertThatThrownBy(() -> service.accept(id, PARTNER)).isInstanceOf(InviteException.AlreadyCompleted.class);
    }

    @Test
    void 만료된_링크는_못_열지만_완료된_링크는_계속_열림() {
        String pending = service.create(ME, null).getId();
        String completed = service.create(ME, null).getId();
        service.accept(completed, PARTNER);
        em.flush();
        em.clear();

        clock.advance(Duration.ofDays(31));

        assertThatThrownBy(() -> service.get(pending)).isInstanceOf(InviteException.Expired.class);
        assertThat(service.get(completed).isCompleted()).isTrue();
    }

    @Test
    void ID가_겹치면_기존_링크를_덮어쓰지_않고_실패() {
        InviteIdGenerator sameId = new InviteIdGenerator() {
            @Override String next() { return "SAMEID000001"; }
        };
        InviteService fixed = new InviteService(repository, chartCalculator, matchCalculator, sameId, clock, Duration.ofDays(30));

        fixed.create(ME, "첫번째");
        em.flush();
        em.clear();

        assertThatThrownBy(() -> {
            fixed.create(PARTNER, "두번째");
            em.flush();
        }).isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    /** 만료 테스트용으로 앞으로 돌릴 수 있는 시계 */
    static class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-01-01T00:00:00Z");

        void advance(Duration d) { now = now.plus(d); }

        @Override public ZoneId getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    }

    @TestConfiguration
    static class ClockConfig {
        @Bean MutableClock clock() { return new MutableClock(); }
    }
}

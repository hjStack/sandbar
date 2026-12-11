package com.sandbar.invite;

import com.sandbar.saju.domain.BirthInput;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.engine.ChartCalculator;
import com.sandbar.saju.engine.MatchCalculator;
import com.sandbar.saju.engine.MatchCalculator.MatchResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

@Service
public class InviteService {

    private final MatchInviteRepository repository;
    private final ChartCalculator chartCalculator;
    private final MatchCalculator matchCalculator;
    private final InviteIdGenerator idGenerator;
    private final Clock clock;
    private final Duration ttl;

    public InviteService(MatchInviteRepository repository, ChartCalculator chartCalculator,
                         MatchCalculator matchCalculator, InviteIdGenerator idGenerator, Clock clock,
                         @Value("${invite.ttl:P30D}") Duration ttl) {
        this.repository = repository;
        this.chartCalculator = chartCalculator;
        this.matchCalculator = matchCalculator;
        this.idGenerator = idGenerator;
        this.clock = clock;
        this.ttl = ttl;
    }

    @Transactional
    public MatchInvite create(BirthInput owner, String nickname) {
        Chart chart = chartCalculator.calculate(owner);
        Instant now = clock.instant();
        return repository.save(new MatchInvite(idGenerator.next(), nickname, chart, now, now.plus(ttl)));
    }

    @Transactional(readOnly = true)
    public MatchInvite get(String id) {
        MatchInvite invite = repository.findById(id).orElseThrow(InviteException.NotFound::new);
        if (invite.isExpired(clock.instant())) throw new InviteException.Expired();
        return invite;
    }

    /** 상대가 링크로 들어와 생년월일을 입력하면 궁합을 계산해 저장 */
    @Transactional
    public MatchResult accept(String id, BirthInput partner) {
        MatchInvite invite = get(id);
        if (invite.isCompleted()) throw new InviteException.AlreadyCompleted();

        Chart partnerChart = chartCalculator.calculate(partner);
        MatchResult result = matchCalculator.match(invite.getOwnerChart(), partnerChart);
        invite.complete(partnerChart, result.score(), result.tags(), clock.instant());
        return result;
    }
}

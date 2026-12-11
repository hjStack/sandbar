package com.sandbar.saju.xmas;

import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Element;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class XmasCalculatorTest {

    private final XmasCalculator calc = new XmasCalculator(XmasProperties.defaults());

    private static Pillar p(Stem s, Branch b) { return new Pillar(s, b); }

    private static Chart chart(Pillar day, Gender g) {
        return new Chart(p(Stem.GAP, Branch.JA), p(Stem.BYEONG, Branch.IN), day, null, g);
    }

    /** 2000-01-01 = 戊午일(60갑자 54번)을 기준으로 한 독립 공식과 라이브러리 일진이 같은지 */
    @Test
    void 일진은_60갑자_공식과_같다() {
        LocalDate anchor = LocalDate.of(2000, 1, 1);
        for (int d = 14; d <= 25; d++) {
            long diff = LocalDate.of(2026, 12, d).toEpochDay() - anchor.toEpochDay();
            int idx = (int) Math.floorMod(54 + diff, 60);
            Pillar got = XmasCalculator.dayPillar(2026, d);
            assertThat(got.stem()).isEqualTo(Stem.values()[idx % 10]);
            assertThat(got.branch()).isEqualTo(Branch.values()[idx % 12]);
        }
    }

    @Test
    void 일간과_천간합인_날은_설렘이_크다() {
        Pillar eve = XmasCalculator.dayPillar(2026, 24);
        Stem partner = Stem.values()[(eve.stem().ordinal() + 5) % 10];
        Chart hap = chart(p(partner, Branch.CHUK), Gender.FEMALE);
        Chart same = chart(p(eve.stem(), Branch.CHUK), Gender.FEMALE);
        assertThat(XmasCalculator.dayScore(hap, eve)).isGreaterThan(XmasCalculator.dayScore(same, eve) + 15);
        assertThat(XmasCalculator.vibe(partner, eve.stem(), Stem.GAP)).isEqualTo("hap");
    }

    @Test
    void 일지와_충이면_점수가_깎이고_조심_태그() {
        Pillar eve = XmasCalculator.dayPillar(2026, 24);
        Branch clash = Branch.values()[(eve.branch().ordinal() + 6) % 12];
        Branch neutral = Branch.values()[(eve.branch().ordinal() + 3) % 12];
        Chart c = chart(p(Stem.MU, clash), Gender.MALE);
        Chart n = chart(p(Stem.MU, neutral), Gender.MALE);
        assertThat(XmasCalculator.dayScore(c, eve)).isLessThan(XmasCalculator.dayScore(n, eve));
        assertThat(calc.calculate(c).tags()).contains("xmas.caution.clash");
    }

    @Test
    void 연애_별은_성별에_따라_다르다() {
        // 여자 갑목: 금(나를 극함)이 연애 별 / 남자 갑목: 토(내가 극함)가 연애 별
        assertThat(XmasCalculator.isLoveStar(Gender.FEMALE, Element.WOOD, Element.METAL)).isTrue();
        assertThat(XmasCalculator.isLoveStar(Gender.FEMALE, Element.WOOD, Element.EARTH)).isFalse();
        assertThat(XmasCalculator.isLoveStar(Gender.MALE, Element.WOOD, Element.EARTH)).isTrue();
        assertThat(XmasCalculator.isLoveStar(null, Element.WOOD, Element.EARTH)).isTrue();
    }

    @Test
    void 행운_오행은_제일_적은_오행_동점이면_인성() {
        // 갑자 병인 [임자] : 목2(갑,인) 화1(병) 수3(자,임,자) → 토·금 0개 동점, 일간 임수의 인성은 금
        Chart c = chart(p(Stem.IM, Branch.JA), null);
        assertThat(XmasCalculator.luckyElement(c)).isEqualTo(Element.METAL);
    }

    @Test
    void 결과_모양() {
        var r = calc.calculate(chart(p(Stem.GYE, Branch.HAE), Gender.FEMALE));
        assertThat(r.year()).isEqualTo(2026);
        assertThat(r.score()).isBetween(60, 99);
        assertThat(r.bestDay()).isIn(24, 25);
        assertThat(r.peakDay()).isBetween(14, 23);
        assertThat(r.days()).hasSize(12);
        assertThat(r.days()).allSatisfy(d -> assertThat(d.level()).isBetween(1, 6));
        assertThat(r.tags()).hasSize(5).anySatisfy(t -> assertThat(t).startsWith("xmas.vibe."))
                .contains("xmas.letter.water");
    }

    @Test
    void 점수_단계_변환() {
        assertThat(XmasCalculator.level(50)).isEqualTo(1);
        assertThat(XmasCalculator.level(70)).isEqualTo(3);
        assertThat(XmasCalculator.level(99)).isEqualTo(6);
    }
}

package com.sandbar.saju.engine;

import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Stem;
import org.junit.jupiter.api.Test;

import static com.sandbar.saju.engine.SajuAnalyzerTest.chart;
import static org.assertj.core.api.Assertions.assertThat;

class MatchCalculatorTest {

    private final MatchCalculator calc = new MatchCalculator(SajuProperties.defaults());

    @Test
    void 갑기_천간합_자축_육합_목극토() {
        var r = calc.match(chart(Stem.GAP, Branch.JA), chart(Stem.GI, Branch.CHUK));
        assertThat(r.tags()).containsExactly("match.icontrol", "match.stemHap", "match.branchHap");
        assertThat(r.score()).isEqualTo(60 - 5 + 15 + 10);
    }

    @Test
    void 상대가_나를_생함() {
        var r = calc.match(chart(Stem.BYEONG, Branch.IN), chart(Stem.GAP, Branch.IN));
        assertThat(r.tags()).containsExactly("match.theygive");
        assertThat(r.score()).isEqualTo(75);
    }

    @Test
    void 점수는_최저_55로_보정() {
        assertThat(calc.match(chart(Stem.GAP, Branch.JA), chart(Stem.MU, Branch.O)).score()).isEqualTo(55);
    }
}

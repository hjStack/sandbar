package com.sandbar.saju.engine;

import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SajuAnalyzerTest {

    private final SajuAnalyzer analyzer = new SajuAnalyzer(SajuProperties.defaults());

    /** 연·월은 갑자, 시주 없음, 여성 */
    static Chart chart(Stem dayStem, Branch dayBranch) {
        return chart(new Pillar(Stem.GAP, Branch.JA), new Pillar(Stem.GAP, Branch.JA), dayStem, dayBranch, Gender.FEMALE);
    }

    static Chart chart(Pillar year, Pillar month, Stem dayStem, Branch dayBranch, Gender g) {
        return new Chart(year, month, new Pillar(dayStem, dayBranch), null, g);
    }

    @Test
    void 기본_태그_순서() {
        assertThat(analyzer.analyze(chart(Stem.EUL, Branch.SA)))
                .startsWith("day.eul", "spouse.sa");
    }

    @Test
    void 도화와_홍염_둘다() {
        // 일지 午(인오술) → 도화 卯가 월지에 있음, 갑 일간 홍염 = 午
        Chart c = chart(new Pillar(Stem.GAP, Branch.JA), new Pillar(Stem.GAP, Branch.MYO), Stem.GAP, Branch.O, Gender.FEMALE);
        assertThat(analyzer.analyze(c)).contains("sinsal.both");
    }

    @Test
    void 일지_충() {
        assertThat(analyzer.analyze(chart(Stem.BYEONG, Branch.O))).contains("spouse.clash");
    }

    @Test
    void 일지_합() {
        assertThat(analyzer.analyze(chart(Stem.BYEONG, Branch.CHUK))).contains("spouse.harmony");
    }

    @Test
    void 성별_없으면_연애별_태그_없음() {
        Chart c = chart(new Pillar(Stem.GAP, Branch.JA), new Pillar(Stem.GAP, Branch.JA), Stem.GAP, Branch.IN, null);
        assertThat(analyzer.analyze(c)).noneMatch(t -> t.startsWith("love."));
    }

    @Test
    void 여성_갑목_일간에_금이_많으면_love_strong() {
        Chart c = chart(new Pillar(Stem.GYEONG, Branch.SIN), new Pillar(Stem.SIN, Branch.YU), Stem.GAP, Branch.IN, Gender.FEMALE);
        assertThat(analyzer.analyze(c)).contains("love.strong");
    }

    @Test
    void 남성_갑목_일간은_토가_재성() {
        // 무(양토)·기(음토) → 편재 1, 정재 1, 지지 子子寅 에는 토 없음
        Chart c = chart(new Pillar(Stem.MU, Branch.JA), new Pillar(Stem.GI, Branch.JA), Stem.GAP, Branch.IN, Gender.MALE);
        assertThat(analyzer.countLoveStars(c)).isEqualTo(new SajuAnalyzer.LoveStars(1, 1));
        assertThat(analyzer.analyze(c)).contains("love.mixed");
    }
}

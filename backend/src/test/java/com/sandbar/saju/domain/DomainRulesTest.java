package com.sandbar.saju.domain;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DomainRulesTest {

    @Test
    void 천간합은_갑기_을경_병신_정임_무계뿐() {
        int count = 0;
        for (Stem a : Stem.values()) for (Stem b : Stem.values()) if (a.isHapWith(b)) count++;
        assertThat(count).isEqualTo(10); // 5쌍 × 양방향
        assertThat(Stem.GAP.isHapWith(Stem.GI)).isTrue();
        assertThat(Stem.MU.isHapWith(Stem.GYE)).isTrue();
        assertThat(Stem.GAP.isHapWith(Stem.EUL)).isFalse();
    }

    @Test
    void 육합과_육충() {
        assertThat(Branch.JA.isHapWith(Branch.CHUK)).isTrue();
        assertThat(Branch.IN.isHapWith(Branch.HAE)).isTrue();
        assertThat(Branch.O.isHapWith(Branch.MI)).isTrue();
        assertThat(Branch.JA.isHapWith(Branch.IN)).isFalse();
        int hap = 0, clash = 0;
        for (Branch a : Branch.values()) for (Branch b : Branch.values()) {
            if (a.isHapWith(b)) hap++;
            if (a.clashesWith(b)) clash++;
        }
        assertThat(hap).isEqualTo(12);
        assertThat(clash).isEqualTo(12);
        assertThat(Branch.JA.clashesWith(Branch.O)).isTrue();
        assertThat(Branch.SA.clashesWith(Branch.HAE)).isTrue();
    }

    @Test
    void 오행_상생상극() {
        assertThat(Element.WOOD.generates(Element.FIRE)).isTrue();
        assertThat(Element.WATER.generates(Element.WOOD)).isTrue();
        assertThat(Element.WOOD.controls(Element.EARTH)).isTrue();
        assertThat(Element.FIRE.controls(Element.METAL)).isTrue();
    }

    @Test
    void 지지_본기() {
        assertThat(Branch.JA.mainStem()).isEqualTo(Stem.GYE);
        assertThat(Branch.SA.mainStem()).isEqualTo(Stem.BYEONG);
        assertThat(Branch.HAE.mainStem()).isEqualTo(Stem.IM);
    }
}

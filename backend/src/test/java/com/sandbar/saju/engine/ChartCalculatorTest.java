package com.sandbar.saju.engine;

import com.sandbar.saju.domain.BirthInput;
import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ChartCalculatorTest {

    private final ChartCalculator calc = new ChartCalculator();

    private static BirthInput solar(int y, int m, int d, Integer h, Integer mi) {
        return new BirthInput(y, m, d, false, false, h, mi, null, Gender.FEMALE);
    }

    @Test
    void 양력_1995_03_15_14시30분_서울() {
        Chart c = calc.calculate(solar(1995, 3, 15, 14, 30));
        assertThat(c.year()).isEqualTo(new Pillar(Stem.EUL, Branch.HAE));
        assertThat(c.month()).isEqualTo(new Pillar(Stem.GI, Branch.MYO));
        assertThat(c.day()).isEqualTo(new Pillar(Stem.EUL, Branch.SA));
        assertThat(c.hour()).isEqualTo(new Pillar(Stem.GYE, Branch.MI));
    }

    @Test
    void 밤_23시50분은_보정후_23시18분_자시_그리고_당일_일주() {
        Chart night = calc.calculate(solar(2000, 1, 1, 23, 50));
        Chart noon = calc.calculate(solar(2000, 1, 1, 12, 0));
        assertThat(night.hour().branch()).isEqualTo(Branch.JA);
        assertThat(night.day()).isEqualTo(noon.day());
    }

    @Test
    void 자정_10분_출생은_보정후_전날_23시38분이라_전날_일주() {
        Chart afterMidnight = calc.calculate(solar(2000, 1, 2, 0, 10));
        Chart prevNoon = calc.calculate(solar(2000, 1, 1, 12, 0));
        assertThat(afterMidnight.day()).isEqualTo(prevNoon.day());
        assertThat(afterMidnight.day()).isEqualTo(new Pillar(Stem.MU, Branch.O)); // 戊午 = 1월 1일 일주
        assertThat(afterMidnight.hour().branch()).isEqualTo(Branch.JA);
    }

    @Test
    void 시간_모름이면_시주_없음() {
        assertThat(calc.calculate(solar(1995, 3, 15, null, null)).hour()).isNull();
    }

    @Test
    void 음력_윤달_입력() {
        Chart lunar = calc.calculate(new BirthInput(2020, 4, 10, true, true, null, null, null, null));
        Chart solar = calc.calculate(solar(2020, 6, 1, null, null));
        assertThat(lunar.day()).isEqualTo(solar.day());
    }

    @Test
    void 진태양시_서울_마이너스32분_1988_서머타임_추가_마이너스60분() {
        assertThat(ChartCalculator.toSolarTime(LocalDateTime.of(2000, 1, 1, 12, 0), ChartCalculator.SEOUL_LONGITUDE))
                .isEqualTo(LocalDateTime.of(2000, 1, 1, 11, 28));
        assertThat(ChartCalculator.toSolarTime(LocalDateTime.of(1988, 7, 1, 12, 0), ChartCalculator.SEOUL_LONGITUDE))
                .isEqualTo(LocalDateTime.of(1988, 7, 1, 10, 28));
    }

    @Test
    void 존재하지_않는_날짜는_예외() {
        assertThatThrownBy(() -> calc.calculate(solar(2023, 2, 30, null, null)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> calc.calculate(new BirthInput(2023, 4, 10, true, true, null, null, null, null)))
                .isInstanceOf(IllegalArgumentException.class); // 2023년엔 윤4월 없음
    }
}

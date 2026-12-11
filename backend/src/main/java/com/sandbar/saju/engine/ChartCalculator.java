package com.sandbar.saju.engine;

import com.nlf.calendar.EightChar;
import com.nlf.calendar.Lunar;
import com.nlf.calendar.Solar;
import com.sandbar.saju.domain.BirthInput;
import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** 생년월일시 → 사주 네 기둥. 타임존 없는 LocalDateTime 으로만 계산 */
@Component
public class ChartCalculator {

    static final double SEOUL_LONGITUDE = 126.98;
    static final double KST_MERIDIAN = 135;

    /**
     * 한국 서머타임 기간 (현지 시각, [시작, 끝)).
     * TODO: 1948~1951, 1955~1960 기간은 정확한 날짜를 확인한 뒤 추가.
     * TODO: 1954-03-21 ~ 1961-08-09에는 표준시가 UTC+8:30이라 경도 보정값이 달라짐.
     */
    static final List<LocalDateTime[]> KOREA_DST = List.of(
            new LocalDateTime[]{LocalDateTime.of(1987, 5, 10, 2, 0), LocalDateTime.of(1987, 10, 11, 3, 0)},
            new LocalDateTime[]{LocalDateTime.of(1988, 5, 8, 2, 0), LocalDateTime.of(1988, 10, 9, 3, 0)}
    );

    public Chart calculate(BirthInput in) {
        LocalDate date = toSolarDate(in);
        boolean timeKnown = in.hour() != null;

        // 시간을 알면 진태양시로 보정, 모르면 정오로 두고 시주는 버린다
        LocalDateTime clock = date.atTime(timeKnown ? in.hour() : 12, timeKnown && in.minute() != null ? in.minute() : 0);
        if (timeKnown) clock = toSolarTime(clock, in.longitude() != null ? in.longitude() : SEOUL_LONGITUDE);

        EightChar ec = Solar.fromYmdHms(clock.getYear(), clock.getMonthValue(), clock.getDayOfMonth(),
                clock.getHour(), clock.getMinute(), 0).getLunar().getEightChar();
        // 야자시 정책(확정): 진태양시 자정 전(23~24시)은 당일 일주, 자정 후 다음 날 일주.
        // 서울 보정(-32분) 때문에 시계 00:00~00:31 출생은 전날 일주가 된다. 바꾸지 말 것.
        ec.setSect(2);

        return new Chart(
                pillar(ec.getYearGan(), ec.getYearZhi()),
                pillar(ec.getMonthGan(), ec.getMonthZhi()),
                pillar(ec.getDayGan(), ec.getDayZhi()),
                timeKnown ? pillar(ec.getTimeGan(), ec.getTimeZhi()) : null,
                in.gender());
    }

    /** 음력이면 양력으로 변환. 존재하지 않는 날짜는 IllegalArgumentException */
    LocalDate toSolarDate(BirthInput in) {
        if (!in.lunar()) {
            Solar.fromYmd(in.year(), in.month(), in.day()); // 검증용 (잘못된 날짜면 예외)
            return LocalDate.of(in.year(), in.month(), in.day());
        }
        Solar s = Lunar.fromYmdHms(in.year(), in.leapMonth() ? -in.month() : in.month(), in.day(), 12, 0, 0).getSolar();
        return LocalDate.of(s.getYear(), s.getMonth(), s.getDay());
    }

    /** 시계 시각 → 진태양시(평균태양시). 서울 기준 약 -32분, 서머타임이면 추가 -60분 */
    static LocalDateTime toSolarTime(LocalDateTime clock, double longitude) {
        boolean inDst = KOREA_DST.stream().anyMatch(p -> !clock.isBefore(p[0]) && clock.isBefore(p[1]));
        long offsetMin = Math.round((longitude - KST_MERIDIAN) * 4) - (inDst ? 60 : 0);
        return clock.plusMinutes(offsetMin);
    }

    private static Pillar pillar(String gan, String zhi) {
        return new Pillar(Stem.fromHanja(gan), Branch.fromHanja(zhi));
    }
}

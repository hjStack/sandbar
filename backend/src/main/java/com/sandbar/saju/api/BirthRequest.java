package com.sandbar.saju.api;

import com.sandbar.saju.domain.BirthInput;
import com.sandbar.saju.domain.Gender;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * 예: {"year":1995,"month":3,"day":15,"lunar":false,"hour":14,"minute":30,"gender":"female"}
 * hour 생략 = 시간 모름, gender 생략 = 성별 미지정, longitude 생략 = 서울
 */
public record BirthRequest(
        @NotNull @Min(1900) @Max(2100) Integer year,
        @NotNull @Min(1) @Max(12) Integer month,
        @NotNull @Min(1) @Max(31) Integer day,
        Boolean lunar,              // 생략 = 양력 (Jackson 3는 생략된 값을 boolean 기본형에 못 넣음)
        Boolean leapMonth,
        @Min(0) @Max(23) Integer hour,
        @Min(0) @Max(59) Integer minute,
        @DecimalMin("124.0") @DecimalMax("132.0") Double longitude,
        Gender gender) {

    public BirthInput toInput() {
        return new BirthInput(year, month, day, Boolean.TRUE.equals(lunar), Boolean.TRUE.equals(leapMonth),
                hour, minute, longitude, gender);
    }
}

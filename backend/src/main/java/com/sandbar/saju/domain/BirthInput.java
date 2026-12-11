package com.sandbar.saju.domain;

/**
 * @param hour      null = 시간 모름
 * @param longitude null = 서울
 * @param gender    null = 성별 미지정 (연애 별 섹션 생략)
 */
public record BirthInput(
        int year, int month, int day,
        boolean lunar, boolean leapMonth,
        Integer hour, Integer minute,
        Double longitude,
        Gender gender) {}

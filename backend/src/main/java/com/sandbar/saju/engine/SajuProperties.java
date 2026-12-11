package com.sandbar.saju.engine;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** 조정 가능한 기준값. application.yml 의 saju.* 로 덮어쓸 수 있음 */
@ConfigurationProperties("saju")
public record SajuProperties(LoveStar loveStar, MatchScore matchScore) {

    public SajuProperties {
        if (loveStar == null) loveStar = new LoveStar(3, 2);
        if (matchScore == null) matchScore = new MatchScore(60, 15, 10, -5, 15, 10, -10, 55, 100);
    }

    /**
     * @param strongMinCount  연애 별이 이 개수 이상이면 love.strong
     * @param dominantMinDiff 정/편 차이가 이 이상이면 한쪽이 강함
     */
    public record LoveStar(int strongMinCount, int dominantMinDiff) {}

    public record MatchScore(
            int base, int generates, int same, int controls,
            int stemHap, int branchHap, int branchClash,
            int displayMin, int displayMax) {}

    public static SajuProperties defaults() { return new SajuProperties(null, null); }
}

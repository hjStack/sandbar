package com.sandbar.saju.xmas;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.OffsetDateTime;

/**
 * 크리스마스 연애운 시즌 설정. application.yml 의 saju.xmas.* 로 덮어쓸 수 있음.
 *
 * @param year      운세를 보는 해 (12.14 ~ 12.25 일진을 이 해로 계산)
 * @param openUntil 이 시각부터 새로 보기를 막는다 (운영 규칙: 12.26 0시 KST, 크리스마스 당일까지)
 */
@ConfigurationProperties("saju.xmas")
public record XmasProperties(Integer year, OffsetDateTime openUntil) {

    public XmasProperties {
        if (year == null) year = 2026;
        if (openUntil == null) openUntil = OffsetDateTime.parse(year + "-12-26T00:00:00+09:00");
    }

    public static XmasProperties defaults() { return new XmasProperties(null, null); }
}

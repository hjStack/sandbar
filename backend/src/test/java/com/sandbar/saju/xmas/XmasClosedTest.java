package com.sandbar.saju.xmas;

import com.sandbar.saju.SajuConfig;
import com.sandbar.saju.engine.ChartCalculator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;

/** 2026-12-26 00:00 KST 가 되면 새로 보기를 막는다 */
@WebMvcTest(XmasController.class)
@Import({SajuConfig.class, ChartCalculator.class, XmasCalculator.class, XmasClosedTest.FixedClock.class})
class XmasClosedTest {

    @TestConfiguration
    static class FixedClock {
        @Bean Clock clock() { return Clock.fixed(Instant.parse("2026-12-25T15:00:00Z"), ZoneOffset.UTC); }
    }

    @Autowired MockMvcTester mvc;

    @Test
    void 마감_뒤엔_410() {
        var res = mvc.post().uri("/api/saju/xmas").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":1995,"month":3,"day":15}
                        """);
        assertThat(res).hasStatus(HttpStatus.GONE);
        assertThat(mvc.get().uri("/api/saju/xmas/season")).bodyJson().extractingPath("$.open").isEqualTo(false);
    }
}

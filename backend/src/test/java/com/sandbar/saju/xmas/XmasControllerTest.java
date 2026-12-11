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

/** 시계를 2026-12-25 23:59:59 KST 로 고정. 마감 직전이라 열려 있어야 한다 */
@WebMvcTest(XmasController.class)
@Import({SajuConfig.class, ChartCalculator.class, XmasCalculator.class, XmasControllerTest.FixedClock.class})
class XmasControllerTest {

    @TestConfiguration
    static class FixedClock {
        @Bean Clock clock() { return Clock.fixed(Instant.parse("2026-12-25T14:59:59Z"), ZoneOffset.UTC); }
    }

    @Autowired MockMvcTester mvc;

    @Test
    void 크리스마스_연애운() {
        var res = mvc.post().uri("/api/saju/xmas").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":1995,"month":3,"day":15,"gender":"female"}
                        """);
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.days.length()").isEqualTo(12);
        assertThat(res).bodyJson().extractingPath("$.tags[0]").asString().startsWith("xmas.vibe.");
    }

    @Test
    void 시즌_정보() {
        var res = mvc.get().uri("/api/saju/xmas/season");
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.open").isEqualTo(true);
    }

    @Test
    void 없는_날짜는_400() {
        var res = mvc.post().uri("/api/saju/xmas").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":2023,"month":2,"day":30}
                        """);
        assertThat(res).hasStatus(HttpStatus.BAD_REQUEST);
    }
}

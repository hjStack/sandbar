package com.sandbar.saju.api;

import com.sandbar.saju.SajuConfig;
import com.sandbar.saju.engine.ChartCalculator;
import com.sandbar.saju.engine.MatchCalculator;
import com.sandbar.saju.engine.SajuAnalyzer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;

/** DB 없이 웹 계층 + 엔진만 띄우는 테스트 */
@WebMvcTest(SajuController.class)
@Import({SajuConfig.class, ChartCalculator.class, SajuAnalyzer.class, MatchCalculator.class})
class SajuControllerTest {

    @Autowired MockMvcTester mvc;

    @Test
    void 내_사주() {
        var res = mvc.post().uri("/api/saju/chart").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":1995,"month":3,"day":15,"hour":14,"minute":30,"gender":"female"}
                        """);
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.day.hanja").isEqualTo("乙巳");
        assertThat(res).bodyJson().extractingPath("$.tags[0]").isEqualTo("day.eul");
    }

    @Test
    void 시간_모름이면_hour는_null() {
        var res = mvc.post().uri("/api/saju/chart").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":1995,"month":3,"day":15}
                        """);
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.hour").isNull();
    }

    @Test
    void 궁합() {
        var res = mvc.post().uri("/api/saju/match").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"me":{"year":1995,"month":3,"day":15,"gender":"female"},
                         "partner":{"year":1994,"month":8,"day":2,"gender":"male"}}
                        """);
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.score").asNumber().satisfies(n ->
                assertThat(n.intValue()).isBetween(55, 100));
    }

    @Test
    void 없는_날짜는_400() {
        var res = mvc.post().uri("/api/saju/chart").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":2023,"month":2,"day":30}
                        """);
        assertThat(res).hasStatus(400);
        assertThat(res).bodyJson().extractingPath("$.detail").asString().contains("존재하지 않는 날짜");
    }

    @Test
    void 범위_밖_값은_400() {
        var res = mvc.post().uri("/api/saju/chart").contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"year":1995,"month":13,"day":1}
                        """);
        assertThat(res).hasStatus(400);
    }
}

package com.sandbar.invite.api;

import com.sandbar.invite.InviteException;
import com.sandbar.invite.InviteService;
import com.sandbar.saju.engine.MatchCalculator.MatchResult;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;

@WebMvcTest(InviteController.class)
class InviteControllerTest {

    @Autowired MockMvcTester mvc;
    @MockitoBean InviteService service;

    private static final String BIRTH = """
            {"year":1995,"month":3,"day":15,"gender":"female"}""";

    @Test
    void 수락하면_궁합_결과() {
        given(service.accept(eq("abc"), any())).willReturn(new MatchResult(80, List.of("match.igive")));
        var res = mvc.post().uri("/api/invites/abc/accept").contentType(MediaType.APPLICATION_JSON)
                .content("{\"partner\":" + BIRTH + "}");
        assertThat(res).hasStatusOk();
        assertThat(res).bodyJson().extractingPath("$.score").isEqualTo(80);
    }

    @Test
    void 없는_링크는_404() {
        given(service.get("nope")).willThrow(new InviteException.NotFound());
        assertThat(mvc.get().uri("/api/invites/nope")).hasStatus(404);
    }

    @Test
    void 만료는_410() {
        given(service.get("old")).willThrow(new InviteException.Expired());
        assertThat(mvc.get().uri("/api/invites/old")).hasStatus(410);
    }

    @Test
    void 이미_완료면_409() {
        given(service.accept(eq("done"), any())).willThrow(new InviteException.AlreadyCompleted());
        var res = mvc.post().uri("/api/invites/done/accept").contentType(MediaType.APPLICATION_JSON)
                .content("{\"partner\":" + BIRTH + "}");
        assertThat(res).hasStatus(409);
        assertThat(res).bodyJson().extractingPath("$.detail").asString().contains("이미 궁합을 본 링크");
    }

    @Test
    void 닉네임이_너무_길면_400() {
        var res = mvc.post().uri("/api/invites").contentType(MediaType.APPLICATION_JSON)
                .content("{\"me\":" + BIRTH + ",\"nickname\":\"" + "가".repeat(21) + "\"}");
        assertThat(res).hasStatus(400);
    }
}

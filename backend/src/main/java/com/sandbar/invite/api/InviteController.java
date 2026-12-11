package com.sandbar.invite.api;

import com.sandbar.invite.InviteService;
import com.sandbar.saju.engine.MatchCalculator.MatchResult;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/invites")
public class InviteController {

    private final InviteService service;

    public InviteController(InviteService service) { this.service = service; }

    /** 링크 만들기 → 프론트는 /match/{id} 같은 URL 로 카톡 공유 */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InviteResponse create(@Valid @RequestBody CreateInviteRequest req) {
        return InviteResponse.of(service.create(req.me().toInput(), blankToNull(req.nickname())));
    }

    /** 링크 열기: 입력 전이면 PENDING, 이미 봤으면 COMPLETED + 결과 */
    @GetMapping("/{id}")
    public InviteResponse get(@PathVariable String id) {
        return InviteResponse.of(service.get(id));
    }

    /** 상대가 생년월일 입력 → 궁합 결과 */
    @PostMapping("/{id}/accept")
    public MatchResult accept(@PathVariable String id, @Valid @RequestBody AcceptInviteRequest req) {
        return service.accept(id, req.partner().toInput());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.strip();
    }
}

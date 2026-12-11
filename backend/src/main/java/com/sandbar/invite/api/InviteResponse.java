package com.sandbar.invite.api;

import com.sandbar.invite.MatchInvite;

import java.time.Instant;
import java.util.List;

/**
 * status: PENDING(상대 입력 전) / COMPLETED(궁합 완료).
 * 상대 사주나 생년월일은 내려주지 않는다. score·tags 는 COMPLETED 일 때만 값이 있다.
 */
public record InviteResponse(String id, String ownerNickname, Status status,
                             Instant expiresAt, Integer score, List<String> tags) {

    public enum Status { PENDING, COMPLETED }

    public static InviteResponse of(MatchInvite i) {
        return new InviteResponse(i.getId(), i.getOwnerNickname(),
                i.isCompleted() ? Status.COMPLETED : Status.PENDING,
                i.getExpiresAt(), i.getScore(), i.isCompleted() ? i.getMatchTags() : null);
    }
}

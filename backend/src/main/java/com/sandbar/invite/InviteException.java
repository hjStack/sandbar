package com.sandbar.invite;

public sealed class InviteException extends RuntimeException {

    InviteException(String message) { super(message); }

    public static final class NotFound extends InviteException {
        public NotFound() { super("없는 궁합 링크예요. 링크를 다시 확인해 줘!"); }
    }

    public static final class Expired extends InviteException {
        public Expired() { super("링크가 만료됐어. 다시 보내 달라고 해 줘!"); }
    }

    public static final class AlreadyCompleted extends InviteException {
        public AlreadyCompleted() { super("이미 궁합을 본 링크야. 결과를 확인해 봐!"); }
    }
}

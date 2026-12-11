package com.sandbar.invite;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/** 추측 불가능한 링크 ID (base62 12자 ≈ 71비트). 순번 ID를 쓰면 남의 링크를 훑어볼 수 있다 */
@Component
class InviteIdGenerator {

    private static final char[] ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".toCharArray();
    private static final int LENGTH = 12;
    private final SecureRandom random = new SecureRandom();

    String next() {
        char[] out = new char[LENGTH];
        for (int i = 0; i < LENGTH; i++) out[i] = ALPHABET[random.nextInt(ALPHABET.length)];
        return new String(out);
    }
}

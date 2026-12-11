package com.sandbar.saju.domain;

import java.util.Arrays;

/** 천간. key는 태그·문구 JSON 키와 동일 (예: "day.gap") */
public enum Stem {
    GAP("gap", "甲", Element.WOOD),
    EUL("eul", "乙", Element.WOOD),
    BYEONG("byeong", "丙", Element.FIRE),
    JEONG("jeong", "丁", Element.FIRE),
    MU("mu", "戊", Element.EARTH),
    GI("gi", "己", Element.EARTH),
    GYEONG("gyeong", "庚", Element.METAL),
    SIN("sin", "辛", Element.METAL),
    IM("im", "壬", Element.WATER),
    GYE("gye", "癸", Element.WATER);

    private final String key;
    private final String hanja;
    private final Element element;

    Stem(String key, String hanja, Element element) {
        this.key = key; this.hanja = hanja; this.element = element;
    }

    public String key() { return key; }
    public String hanja() { return hanja; }
    public Element element() { return element; }

    /** 갑·병·무·경·임 = 양 */
    public boolean isYang() { return ordinal() % 2 == 0; }

    /** 천간합: 갑기, 을경, 병신, 정임, 무계 (5칸 차이) */
    public boolean isHapWith(Stem other) { return Math.abs(ordinal() - other.ordinal()) == 5; }

    /**
     * 홍염살이 되는 지지 (일간 기준).
     * 유파마다 표가 다름. 출시 전 검수 1순위.
     */
    public Branch hongyeom() {
        return switch (this) {
            case GAP, EUL -> Branch.O;
            case BYEONG -> Branch.IN;
            case JEONG -> Branch.MI;
            case MU, GI -> Branch.JIN;
            case GYEONG -> Branch.SUL;
            case SIN -> Branch.YU;
            case IM -> Branch.JA;
            case GYE -> Branch.SIN;
        };
    }

    public static Stem fromHanja(String hanja) {
        return Arrays.stream(values()).filter(s -> s.hanja.equals(hanja)).findFirst()
                .orElseThrow(() -> new IllegalStateException("알 수 없는 천간: " + hanja));
    }
}

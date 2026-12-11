package com.sandbar.saju.domain;

import java.util.Arrays;

/** 지지. mainStem = 본기(주된 지장간). 지지의 오행·음양은 본기로 판단 */
public enum Branch {
    JA("ja", "子", Stem.GYE),
    CHUK("chuk", "丑", Stem.GI),
    IN("in", "寅", Stem.GAP),
    MYO("myo", "卯", Stem.EUL),
    JIN("jin", "辰", Stem.MU),
    SA("sa", "巳", Stem.BYEONG),
    O("o", "午", Stem.JEONG),
    MI("mi", "未", Stem.GI),
    SIN("sin", "申", Stem.GYEONG),
    YU("yu", "酉", Stem.SIN),
    SUL("sul", "戌", Stem.MU),
    HAE("hae", "亥", Stem.IM);

    private final String key;
    private final String hanja;
    private final Stem mainStem;

    Branch(String key, String hanja, Stem mainStem) {
        this.key = key; this.hanja = hanja; this.mainStem = mainStem;
    }

    public String key() { return key; }
    public String hanja() { return hanja; }
    public Stem mainStem() { return mainStem; }

    /** 육충: 6칸 차이 (자오, 축미, 인신, 묘유, 진술, 사해) */
    public boolean clashesWith(Branch other) { return Math.abs(ordinal() - other.ordinal()) == 6; }

    /** 육합: 자축, 인해, 묘술, 진유, 사신, 오미 → 0부터 센 순번의 합이 1 또는 13 */
    public boolean isHapWith(Branch other) { return (ordinal() + other.ordinal()) % 12 == 1; }

    /**
     * 이 지지를 기준으로 한 도화 지지 (삼합의 욕지).
     * 인오술→묘, 신자진→유, 사유축→오, 해묘미→자
     */
    public Branch dohwa() {
        return switch (this) {
            case IN, O, SUL -> MYO;
            case SIN, JA, JIN -> YU;
            case SA, YU, CHUK -> O;
            case HAE, MYO, MI -> JA;
        };
    }

    public static Branch fromHanja(String hanja) {
        return Arrays.stream(values()).filter(b -> b.hanja.equals(hanja)).findFirst()
                .orElseThrow(() -> new IllegalStateException("알 수 없는 지지: " + hanja));
    }
}

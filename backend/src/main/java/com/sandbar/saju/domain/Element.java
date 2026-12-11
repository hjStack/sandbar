package com.sandbar.saju.domain;

/** 오행. 상생: 목→화→토→금→수→목, 상극: 목→토→수→화→금→목 */
public enum Element {
    WOOD, FIRE, EARTH, METAL, WATER;

    public Element generated() {
        return switch (this) {
            case WOOD -> FIRE; case FIRE -> EARTH; case EARTH -> METAL; case METAL -> WATER; case WATER -> WOOD;
        };
    }

    public Element controlled() {
        return switch (this) {
            case WOOD -> EARTH; case EARTH -> WATER; case WATER -> FIRE; case FIRE -> METAL; case METAL -> WOOD;
        };
    }

    public boolean generates(Element other) { return generated() == other; }
    public boolean controls(Element other) { return controlled() == other; }
}

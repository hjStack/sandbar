package com.sandbar.invite;

import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;

/**
 * 사주 원국 ↔ DB 문자열. 생년월일 원본은 저장하지 않고 계산된 네 기둥만 저장한다.
 * 형식: "乙亥 己卯 乙巳 癸未" (시간 모름이면 마지막이 "-")
 */
final class ChartCodec {

    private ChartCodec() {}

    static String encode(Chart c) {
        return String.join(" ", code(c.year()), code(c.month()), code(c.day()), c.hour() == null ? "-" : code(c.hour()));
    }

    static Chart decode(String pillars, Gender gender) {
        String[] p = pillars.split(" ");
        if (p.length != 4) throw new IllegalStateException("잘못된 사주 문자열: " + pillars);
        return new Chart(pillar(p[0]), pillar(p[1]), pillar(p[2]), "-".equals(p[3]) ? null : pillar(p[3]), gender);
    }

    private static String code(Pillar p) {
        return p.stem().hanja() + p.branch().hanja();
    }

    private static Pillar pillar(String s) {
        return new Pillar(Stem.fromHanja(s.substring(0, 1)), Branch.fromHanja(s.substring(1, 2)));
    }
}

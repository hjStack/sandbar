package com.sandbar.saju.api;

import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Pillar;

import java.util.List;

/** hour 는 시간 모름이면 null */
public record ChartResponse(PillarDto year, PillarDto month, PillarDto day, PillarDto hour, List<String> tags) {

    /** 예: {"stem":"eul","branch":"hae","hanja":"乙亥"} */
    public record PillarDto(String stem, String branch, String hanja) {
        static PillarDto of(Pillar p) {
            if (p == null) return null;
            return new PillarDto(p.stem().key(), p.branch().key(), p.stem().hanja() + p.branch().hanja());
        }
    }

    public static ChartResponse of(Chart c, List<String> tags) {
        return new ChartResponse(PillarDto.of(c.year()), PillarDto.of(c.month()),
                PillarDto.of(c.day()), PillarDto.of(c.hour()), tags);
    }
}

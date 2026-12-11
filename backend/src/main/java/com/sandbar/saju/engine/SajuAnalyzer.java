package com.sandbar.saju.engine;

import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

/**
 * 사주 원국 → 개인 리포트 태그 (화면 순서대로).
 * 태그는 프론트 saju-copy.ko.json 의 키 경로와 같다. 예: "day.gap", "sinsal.dohwa"
 */
@Component
public class SajuAnalyzer {

    private final SajuProperties props;

    public SajuAnalyzer(SajuProperties props) { this.props = props; }

    public List<String> analyze(Chart c) {
        List<String> tags = new ArrayList<>();
        tags.add("day." + c.day().stem().key());
        tags.add("spouse." + c.day().branch().key());

        Branch dayBranch = c.day().branch();
        List<Branch> others = c.branchesExceptDay();
        if (others.stream().anyMatch(dayBranch::clashesWith)) tags.add("spouse.clash");
        else if (others.stream().anyMatch(dayBranch::isHapWith)) tags.add("spouse.harmony");

        boolean d = hasDohwa(c), h = hasHongyeom(c);
        tags.add(d && h ? "sinsal.both" : d ? "sinsal.dohwa" : h ? "sinsal.hongyeom" : "sinsal.none");

        String love = loveTag(c);
        if (love != null) tags.add(love);
        return tags;
    }

    /** 연지 또는 일지 기준 도화 지지가 원국에 있는가 */
    boolean hasDohwa(Chart c) {
        List<Branch> branches = c.branches();
        return Stream.of(c.year().branch(), c.day().branch()).anyMatch(base -> branches.contains(base.dohwa()));
    }

    boolean hasHongyeom(Chart c) {
        return c.branches().contains(c.day().stem().hongyeom());
    }

    /** 연애 별(여: 관성 = 나를 극하는 오행, 남: 재성 = 내가 극하는 오행) 정/편 개수. 일간 자신은 제외 */
    LoveStars countLoveStars(Chart c) {
        if (c.gender() == null) return null;
        Stem me = c.day().stem();

        List<Stem> others = Stream.concat(
                Stream.of(c.year().stem(), c.month().stem(), c.hour() == null ? null : c.hour().stem()),
                c.pillars().stream().map(Pillar::branch).map(Branch::mainStem)
        ).filter(Objects::nonNull).toList();

        int jeong = 0, pyeon = 0;
        for (Stem s : others) {
            boolean isStar = c.gender() == Gender.FEMALE
                    ? s.element().controls(me.element())
                    : me.element().controls(s.element());
            if (!isStar) continue;
            if (s.isYang() == me.isYang()) pyeon++; else jeong++;
        }
        return new LoveStars(jeong, pyeon);
    }

    String loveTag(Chart c) {
        LoveStars n = countLoveStars(c);
        if (n == null) return null;
        var rule = props.loveStar();
        int total = n.jeong() + n.pyeon();
        if (total == 0) return "love.none";
        if (total >= rule.strongMinCount()) return "love.strong";
        if (n.jeong() - n.pyeon() >= rule.dominantMinDiff()) return "love.jeong";
        if (n.pyeon() - n.jeong() >= rule.dominantMinDiff()) return "love.pyeon";
        return "love.mixed";
    }

    record LoveStars(int jeong, int pyeon) {}
}

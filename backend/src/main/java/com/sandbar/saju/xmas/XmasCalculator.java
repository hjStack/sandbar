package com.sandbar.saju.xmas;

import com.nlf.calendar.Lunar;
import com.nlf.calendar.Solar;
import com.sandbar.saju.domain.Branch;
import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Element;
import com.sandbar.saju.domain.Gender;
import com.sandbar.saju.domain.Pillar;
import com.sandbar.saju.domain.Stem;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

/**
 * 크리스마스 연애운: 12.14 ~ 12.25 일진(그날의 일주)이 내 원국과 어떻게 만나는지로 설렘 점수를 낸다.
 * 결과는 점수와 태그뿐이고, 문구는 프론트 saju-copy.ko.json 의 xmas.* 에 있다.
 */
@Component
public class XmasCalculator {

    static final int FIRST_DAY = 14, EVE = 24, XMAS = 25;
    static final int DAY_MIN = 50, DAY_MAX = 99, SCORE_MIN = 60;

    private final XmasProperties props;

    public XmasCalculator(XmasProperties props) { this.props = props; }

    /**
     * @param score    올해 설렘 지수 60~99 (이브 60% + 크리스마스 40%)
     * @param bestDay  24 또는 25 (둘 중 설렘이 더 큰 날)
     * @param peakDay  14~23일 중 설렘이 제일 큰 날 (설렘 달력 메모용)
     * @param days     12.14 ~ 12.25 하루별 설렘 단계 1~6
     * @param tags     xmas.vibe.*, xmas.lucky.*, xmas.best.*, xmas.caution.*, xmas.letter.*
     */
    public record XmasResult(int year, int score, int bestDay, int peakDay, List<DayLevel> days, List<String> tags) {}

    public record DayLevel(int day, int level) {}

    public XmasResult calculate(Chart me) {
        int year = props.year();
        List<Integer> scores = IntStream.rangeClosed(FIRST_DAY, XMAS)
                .mapToObj(d -> dayScore(me, dayPillar(year, d))).toList();
        int eve = scores.get(EVE - FIRST_DAY), xmas = scores.get(XMAS - FIRST_DAY);
        // 시즌 이벤트라 표시 점수는 60~99로 살짝 끌어올린다 (하루 점수 50~99 → 60~99)
        float raw = eve * 0.6f + xmas * 0.4f;
        int score = Math.clamp(Math.round(SCORE_MIN + (raw - DAY_MIN) * 0.85f), SCORE_MIN, DAY_MAX);
        int bestDay = eve >= xmas ? EVE : XMAS;
        int peakDay = IntStream.range(0, EVE - FIRST_DAY).boxed()
                .max(Comparator.comparingInt(scores::get)).orElse(0) + FIRST_DAY;

        List<DayLevel> days = new ArrayList<>();
        for (int i = 0; i < scores.size(); i++) days.add(new DayLevel(FIRST_DAY + i, level(scores.get(i))));

        Pillar evePillar = dayPillar(year, EVE), xmasPillar = dayPillar(year, XMAS);
        Branch spouse = me.day().branch();
        boolean clash = spouse.clashesWith(evePillar.branch()) || spouse.clashesWith(xmasPillar.branch());

        List<String> tags = List.of(
                "xmas.vibe." + vibe(me.day().stem(), evePillar.stem(), xmasPillar.stem()),
                "xmas.lucky." + luckyElement(me).name().toLowerCase(),
                "xmas.best." + (bestDay == EVE ? "eve" : "xmas"),
                "xmas.caution." + (clash ? "clash" : "normal"),
                "xmas.letter." + me.day().stem().element().name().toLowerCase());
        return new XmasResult(year, score, bestDay, peakDay, days, tags);
    }

    /** 그날 일주. 일주는 자정 기준이라 정오로 계산해도 같다 */
    static Pillar dayPillar(int year, int day) {
        Lunar l = Solar.fromYmd(year, 12, day).getLunar();
        return new Pillar(Stem.fromHanja(l.getDayGan()), Branch.fromHanja(l.getDayZhi()));
    }

    /**
     * 하루 설렘 점수 50~99.
     * 천간: 일간과 합 +20 / 연애 별(여: 관성, 남: 재성) +12 / 식상(내가 생함, 표현) +8 / 인성 +4 / 그 밖의 극 -4.
     * 지지: 일지(배우자 자리)와 합 +10, 충 -10 / 도화 +10 / 홍염 +6.
     */
    static int dayScore(Chart me, Pillar d) {
        Stem dm = me.day().stem();
        Element mine = dm.element(), theirs = d.stem().element();
        int s = 60;

        if (dm.isHapWith(d.stem())) s += 20;
        else if (isLoveStar(me.gender(), mine, theirs)) s += 12;
        else if (mine.generates(theirs)) s += 8;
        else if (theirs.generates(mine)) s += 4;
        else if (mine.controls(theirs) || theirs.controls(mine)) s -= 4;

        Branch spouse = me.day().branch();
        if (spouse.isHapWith(d.branch())) s += 10;
        if (spouse.clashesWith(d.branch())) s -= 10;
        if (d.branch() == me.year().branch().dohwa() || d.branch() == spouse.dohwa()) s += 10;
        if (d.branch() == dm.hongyeom()) s += 6;

        return Math.clamp(s, DAY_MIN, DAY_MAX);
    }

    /** 성별을 모르면 관성·재성 둘 다 연애 별로 본다 */
    static boolean isLoveStar(Gender g, Element mine, Element theirs) {
        if (g == Gender.FEMALE) return theirs.controls(mine);
        if (g == Gender.MALE) return mine.controls(theirs);
        return theirs.controls(mine) || mine.controls(theirs);
    }

    /** 50~99 → 1~6 */
    static int level(int score) {
        return Math.clamp((score - 50) / 8 + 1, 1, 6);
    }

    /** 이브(또는 크리스마스)에 천간합이면 hap, 아니면 이브 일간과 내 일간의 관계 */
    static String vibe(Stem me, Stem eve, Stem xmas) {
        if (me.isHapWith(eve) || me.isHapWith(xmas)) return "hap";
        Element a = me.element(), b = eve.element();
        if (a == b) return "same";
        if (a.generates(b)) return "igive";
        if (b.generates(a)) return "theygive";
        if (a.controls(b)) return "icontrol";
        return "theycontrol";
    }

    /**
     * 행운 오행: 원국(지지는 본기로)에서 제일 적은 오행.
     * 동점이면 일간을 생해 주는 오행(인성) → 그다음은 목화토금수 순.
     */
    static Element luckyElement(Chart me) {
        Map<Element, Integer> n = new EnumMap<>(Element.class);
        for (Element e : Element.values()) n.put(e, 0);
        for (Pillar p : me.pillars()) {
            n.merge(p.stem().element(), 1, Integer::sum);
            n.merge(p.branch().mainStem().element(), 1, Integer::sum);
        }
        Element mine = me.day().stem().element();
        Element support = List.of(Element.values()).stream().filter(e -> e.generates(mine)).findFirst().orElseThrow();
        return List.of(Element.values()).stream()
                .min(Comparator.<Element>comparingInt(n::get).thenComparing(e -> e == support ? 0 : 1))
                .orElseThrow();
    }
}

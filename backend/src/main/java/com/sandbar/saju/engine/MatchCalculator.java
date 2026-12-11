package com.sandbar.saju.engine;

import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Element;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class MatchCalculator {

    private final SajuProperties props;

    public MatchCalculator(SajuProperties props) { this.props = props; }

    public record MatchResult(int score, List<String> tags) {}

    /** a = 링크를 보낸 사람("나"), b = 상대 */
    public MatchResult match(Chart a, Chart b) {
        var w = props.matchScore();
        Element ea = a.day().stem().element(), eb = b.day().stem().element();
        List<String> tags = new ArrayList<>();
        int score = w.base();

        if (ea == eb) { tags.add("match.same"); score += w.same(); }
        else if (ea.generates(eb)) { tags.add("match.igive"); score += w.generates(); }
        else if (eb.generates(ea)) { tags.add("match.theygive"); score += w.generates(); }
        else if (ea.controls(eb)) { tags.add("match.icontrol"); score += w.controls(); }
        else { tags.add("match.theycontrol"); score += w.controls(); }

        if (a.day().stem().isHapWith(b.day().stem())) { tags.add("match.stemHap"); score += w.stemHap(); }
        if (a.day().branch().isHapWith(b.day().branch())) { tags.add("match.branchHap"); score += w.branchHap(); }
        if (a.day().branch().clashesWith(b.day().branch())) { tags.add("match.branchClash"); score += w.branchClash(); }

        return new MatchResult(Math.clamp(score, w.displayMin(), w.displayMax()), tags);
    }
}

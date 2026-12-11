package com.sandbar.saju.api;

import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.engine.ChartCalculator;
import com.sandbar.saju.engine.MatchCalculator;
import com.sandbar.saju.engine.MatchCalculator.MatchResult;
import com.sandbar.saju.engine.SajuAnalyzer;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/saju")
public class SajuController {

    private final ChartCalculator chartCalculator;
    private final SajuAnalyzer analyzer;
    private final MatchCalculator matchCalculator;

    public SajuController(ChartCalculator chartCalculator, SajuAnalyzer analyzer, MatchCalculator matchCalculator) {
        this.chartCalculator = chartCalculator;
        this.analyzer = analyzer;
        this.matchCalculator = matchCalculator;
    }

    /** 내 연애 사주: 네 기둥 + 리포트 태그 */
    @PostMapping("/chart")
    public ChartResponse chart(@Valid @RequestBody BirthRequest req) {
        Chart c = chartCalculator.calculate(req.toInput());
        return ChartResponse.of(c, analyzer.analyze(c));
    }

    /** 궁합: 점수 + 궁합 태그 */
    @PostMapping("/match")
    public MatchResult match(@Valid @RequestBody MatchRequest req) {
        Chart me = chartCalculator.calculate(req.me().toInput());
        Chart partner = chartCalculator.calculate(req.partner().toInput());
        return matchCalculator.match(me, partner);
    }
}

package com.sandbar.saju.xmas;

import com.sandbar.saju.api.BirthRequest;
import com.sandbar.saju.engine.ChartCalculator;
import com.sandbar.saju.xmas.XmasCalculator.XmasResult;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.DateTimeException;
import java.time.OffsetDateTime;

@RestController
@RequestMapping("/api/saju/xmas")
public class XmasController {

    private final ChartCalculator chartCalculator;
    private final XmasCalculator xmasCalculator;
    private final XmasProperties props;
    private final Clock clock;

    public XmasController(ChartCalculator chartCalculator, XmasCalculator xmasCalculator,
                          XmasProperties props, Clock clock) {
        this.chartCalculator = chartCalculator;
        this.xmasCalculator = xmasCalculator;
        this.props = props;
        this.clock = clock;
    }

    /** 프론트가 랜딩 배너를 보여 줄지 정할 때 쓴다 */
    @GetMapping("/season")
    public Season season() {
        return new Season(props.year(), isOpen(), props.openUntil());
    }

    /** 크리스마스 연애운: 설렘 지수 + 하루별 단계 + 태그. 시즌이 끝나면 410 */
    @PostMapping
    public XmasResult xmas(@Valid @RequestBody BirthRequest req) {
        if (!isOpen()) throw new XmasClosedException();
        return xmasCalculator.calculate(chartCalculator.calculate(req.toInput()));
    }

    private boolean isOpen() {
        return OffsetDateTime.now(clock).isBefore(props.openUntil());
    }

    public record Season(int year, boolean open, OffsetDateTime openUntil) {}

    @ExceptionHandler(XmasClosedException.class)
    ProblemDetail closed(XmasClosedException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.GONE, e.getMessage());
    }

    @ExceptionHandler({IllegalArgumentException.class, DateTimeException.class})
    ProblemDetail invalidDate() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "존재하지 않는 날짜예요. 생년월일을 다시 확인해 줘!");
    }
}

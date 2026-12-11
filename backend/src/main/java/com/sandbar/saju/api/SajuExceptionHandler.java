package com.sandbar.saju.api;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.DateTimeException;

/** 존재하지 않는 날짜(2월 30일, 없는 윤달 등) → 400 */
@RestControllerAdvice(assignableTypes = SajuController.class)
public class SajuExceptionHandler {

    @ExceptionHandler({IllegalArgumentException.class, DateTimeException.class})
    public ProblemDetail invalidDate(RuntimeException e) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "존재하지 않는 날짜예요. 생년월일을 다시 확인해 줘!");
        pd.setProperty("reason", e.getMessage());
        return pd;
    }
}

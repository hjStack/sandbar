package com.sandbar.invite.api;

import com.sandbar.invite.InviteException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.DateTimeException;

@RestControllerAdvice(assignableTypes = InviteController.class)
public class InviteExceptionHandler {

    @ExceptionHandler(InviteException.NotFound.class)
    ProblemDetail notFound(InviteException e) { return problem(HttpStatus.NOT_FOUND, e.getMessage()); }

    @ExceptionHandler(InviteException.Expired.class)
    ProblemDetail expired(InviteException e) { return problem(HttpStatus.GONE, e.getMessage()); }

    @ExceptionHandler(InviteException.AlreadyCompleted.class)
    ProblemDetail completed(InviteException e) { return problem(HttpStatus.CONFLICT, e.getMessage()); }

    /** 두 사람이 거의 동시에 수락한 경우: 늦은 쪽 */
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    ProblemDetail race() { return problem(HttpStatus.CONFLICT, new InviteException.AlreadyCompleted().getMessage()); }

    @ExceptionHandler({IllegalArgumentException.class, DateTimeException.class})
    ProblemDetail invalidDate() { return problem(HttpStatus.BAD_REQUEST, "존재하지 않는 날짜예요. 생년월일을 다시 확인해 줘!"); }

    private static ProblemDetail problem(HttpStatus status, String detail) {
        return ProblemDetail.forStatusAndDetail(status, detail);
    }
}

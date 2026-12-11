package com.sandbar.invite.api;

import com.sandbar.saju.api.BirthRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** 예: {"me":{"year":1995,"month":3,"day":15,"gender":"female"},"nickname":"민지"} */
public record CreateInviteRequest(@Valid @NotNull BirthRequest me, @Size(max = 20) String nickname) {}

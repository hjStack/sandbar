package com.sandbar.invite.api;

import com.sandbar.saju.api.BirthRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record AcceptInviteRequest(@Valid @NotNull BirthRequest partner) {}

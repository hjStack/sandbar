package com.sandbar.saju.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

/** me = 링크를 보낸 사람, partner = 링크로 들어와 입력한 사람 */
public record MatchRequest(@Valid @NotNull BirthRequest me, @Valid @NotNull BirthRequest partner) {}

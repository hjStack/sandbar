package com.sandbar.invite;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
class InviteConfig {

    /** 테스트에서 시간을 고정할 수 있게 Clock 을 빈으로 둔다 */
    @Bean
    Clock clock() { return Clock.systemUTC(); }
}

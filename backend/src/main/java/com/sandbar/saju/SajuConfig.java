package com.sandbar.saju;

import com.sandbar.saju.engine.SajuProperties;
import com.sandbar.saju.xmas.XmasProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties({SajuProperties.class, XmasProperties.class})
public class SajuConfig {}

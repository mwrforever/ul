package com.universe.life.infrastructure.captcha;

import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailCaptchaInfraService {

    private static final String CODE_PREFIX = "captcha:email:code:";
    private static final String LIMIT_PREFIX = "captcha:email:limit:";
    private static final Duration CODE_TTL = Duration.ofMinutes(5);
    private static final Duration LIMIT_TTL = Duration.ofSeconds(60);

    private final StringRedisTemplate stringRedisTemplate;

    public EmailCaptchaInfraService(StringRedisTemplate stringRedisTemplate) {
        this.stringRedisTemplate = stringRedisTemplate;
    }

    public boolean isSendLimited(String email) {
        String key = LIMIT_PREFIX + email;
        return Boolean.TRUE.equals(stringRedisTemplate.hasKey(key));
    }

    public void saveCode(String email, String code) {
        stringRedisTemplate.opsForValue().set(CODE_PREFIX + email, code, CODE_TTL);
        stringRedisTemplate.opsForValue().set(LIMIT_PREFIX + email, "1", LIMIT_TTL);
    }

    public String getCode(String email) {
        return stringRedisTemplate.opsForValue().get(CODE_PREFIX + email);
    }

    public void clearCode(String email) {
        stringRedisTemplate.delete(CODE_PREFIX + email);
    }
}


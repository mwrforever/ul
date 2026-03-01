package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.infrastructure.captcha.EmailCaptchaInfraService;
import com.universe.life.infrastructure.email.EmailCaptchaMailService;
import com.universe.life.interfaces.rest.dto.CaptchaScene;
import java.security.SecureRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class CaptchaAppService {

    private static final Logger LOGGER = LoggerFactory.getLogger(CaptchaAppService.class);
    private static final int CAPTCHA_BASE = 100000;
    private static final int CAPTCHA_BOUND = 900000;

    private final EmailCaptchaInfraService emailCaptchaInfraService;
    private final EmailCaptchaMailService emailCaptchaMailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public CaptchaAppService(
            EmailCaptchaInfraService emailCaptchaInfraService,
            EmailCaptchaMailService emailCaptchaMailService) {
        this.emailCaptchaInfraService = emailCaptchaInfraService;
        this.emailCaptchaMailService = emailCaptchaMailService;
    }

    public void sendEmailCaptcha(String email, CaptchaScene scene) {
        if (emailCaptchaInfraService.isSendLimited(email)) {
            throw new BizException(429, com.universe.life.common.exception.ErrorMessageConstants.CAPTCHA_SEND_TOO_FREQUENT);
        }
        String code = String.valueOf(CAPTCHA_BASE + secureRandom.nextInt(CAPTCHA_BOUND));
        CaptchaScene currentScene = scene == null ? CaptchaScene.GENERAL : scene;
        emailCaptchaMailService.sendCaptchaEmail(email, code, currentScene);
        emailCaptchaInfraService.saveCode(email, code);
        LOGGER.info("email captcha sent, email={}, scene={}", email, currentScene);
    }

    public boolean verifyEmailCaptcha(String email, String code) {
        String expected = emailCaptchaInfraService.getCode(email);
        if (expected == null || !expected.equals(code)) {
            return false;
        }
        emailCaptchaInfraService.clearCode(email);
        return true;
    }
}



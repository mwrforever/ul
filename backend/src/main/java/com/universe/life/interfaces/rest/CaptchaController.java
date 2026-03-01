package com.universe.life.interfaces.rest;

import com.universe.life.application.service.CaptchaAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaSendDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaVerifyDTO;
import com.universe.life.interfaces.rest.support.LegacyApiDeprecationSupport;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/captchas")
public class CaptchaController {

    private final CaptchaAppService captchaAppService;

    public CaptchaController(CaptchaAppService captchaAppService) {
        this.captchaAppService = captchaAppService;
    }

    @PostMapping("/email/send")
    public ApiResponseDTO<String> sendEmailCaptcha(
            @Valid @RequestBody EmailCaptchaSendDTO emailCaptchaSendDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/auth/captchas/email/send");
        captchaAppService.sendEmailCaptcha(emailCaptchaSendDTO.getEmail(), emailCaptchaSendDTO.getScene());
        return ApiResponseDTO.success("sent");
    }

    @PostMapping("/email/verify")
    public ApiResponseDTO<Boolean> verifyEmailCaptcha(
            @Valid @RequestBody EmailCaptchaVerifyDTO emailCaptchaVerifyDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/auth/captchas/email/verify");
        boolean verified = captchaAppService.verifyEmailCaptcha(
                emailCaptchaVerifyDTO.getEmail(), emailCaptchaVerifyDTO.getCode());
        return ApiResponseDTO.success(verified);
    }
}


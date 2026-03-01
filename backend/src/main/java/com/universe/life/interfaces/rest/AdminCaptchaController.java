package com.universe.life.interfaces.rest;

import com.universe.life.application.service.CaptchaAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaSendDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaVerifyDTO;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/captchas")
public class AdminCaptchaController {

    private final CaptchaAppService captchaAppService;

    public AdminCaptchaController(CaptchaAppService captchaAppService) {
        this.captchaAppService = captchaAppService;
    }

    @PostMapping("/email/send")
    @PreAuthorize("@pms.hasPermission('CAPTCHA_MANAGE')")
    public ApiResponseDTO<String> sendEmailCaptcha(@Valid @RequestBody EmailCaptchaSendDTO emailCaptchaSendDTO) {
        captchaAppService.sendEmailCaptcha(emailCaptchaSendDTO.getEmail(), emailCaptchaSendDTO.getScene());
        return ApiResponseDTO.success("sent");
    }

    @PostMapping("/email/verify")
    @PreAuthorize("@pms.hasPermission('CAPTCHA_MANAGE')")
    public ApiResponseDTO<Boolean> verifyEmailCaptcha(@Valid @RequestBody EmailCaptchaVerifyDTO emailCaptchaVerifyDTO) {
        boolean verified = captchaAppService.verifyEmailCaptcha(
                emailCaptchaVerifyDTO.getEmail(), emailCaptchaVerifyDTO.getCode());
        return ApiResponseDTO.success(verified);
    }
}


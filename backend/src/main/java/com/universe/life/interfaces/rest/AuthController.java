package com.universe.life.interfaces.rest;

import com.universe.life.application.service.CaptchaAppService;
import com.universe.life.application.service.UserAppService;
import com.universe.life.application.service.dto.UserTokenDTO;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.AuthEmailRegisterDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatEmailBindDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatBindRegisterDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatLoginDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatLoginResultDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatOauthUrlDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaSendDTO;
import com.universe.life.interfaces.rest.dto.EmailCaptchaVerifyDTO;
import com.universe.life.interfaces.rest.dto.UserLoginDTO;
import com.universe.life.interfaces.rest.dto.UserLogoutDTO;
import com.universe.life.interfaces.rest.dto.UserResetPasswordDTO;
import com.universe.life.interfaces.rest.dto.UserRefreshTokenDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserAppService userAppService;
    private final CaptchaAppService captchaAppService;

    public AuthController(UserAppService userAppService, CaptchaAppService captchaAppService) {
        this.userAppService = userAppService;
        this.captchaAppService = captchaAppService;
    }

    @PostMapping("/login")
    public ApiResponseDTO<UserTokenDTO> login(@Valid @RequestBody UserLoginDTO userLoginDTO) {
        return ApiResponseDTO.success(userAppService.loginUser(userLoginDTO));
    }

    @PostMapping("/register/email")
    public ApiResponseDTO<Long> registerByEmail(@Valid @RequestBody AuthEmailRegisterDTO registerDTO) {
        return ApiResponseDTO.success(userAppService.registerByEmail(registerDTO));
    }

    @PostMapping("/register/wechat-bind")
    public ApiResponseDTO<UserTokenDTO> registerByWechatBind(@Valid @RequestBody AuthWechatBindRegisterDTO bindRegisterDTO) {
        return ApiResponseDTO.success(userAppService.bindWechatAndLogin(bindRegisterDTO));
    }

    @PostMapping("/wechat/login")
    public ApiResponseDTO<AuthWechatLoginResultDTO> loginByWechat(@Valid @RequestBody AuthWechatLoginDTO loginDTO) {
        return ApiResponseDTO.success(userAppService.loginByWechat(loginDTO));
    }

    @GetMapping("/wechat/oauth-url")
    public ApiResponseDTO<AuthWechatOauthUrlDTO> createWechatOauthUrl(
            @NotBlank @RequestParam("redirectUri") String redirectUri) {
        return ApiResponseDTO.success(userAppService.createWechatOauthUrl(redirectUri));
    }

    @GetMapping("/wechat/callback/verify")
    public ResponseEntity<String> verifyWechatCallback(
            @NotBlank @RequestParam("signature") String signature,
            @NotBlank @RequestParam("timestamp") String timestamp,
            @NotBlank @RequestParam("nonce") String nonce,
            @RequestParam(name = "echostr", required = false) String echoString) {
        boolean valid = userAppService.verifyWechatCallbackSignature(signature, timestamp, nonce);
        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("invalid signature");
        }
        if (echoString != null) {
            return ResponseEntity.ok(echoString);
        }
        return ResponseEntity.ok("ok");
    }

    @PostMapping("/wechat/bind-email")
    public ApiResponseDTO<UserTokenDTO> bindWechatByEmail(@Valid @RequestBody AuthWechatEmailBindDTO bindDTO) {
        return ApiResponseDTO.success(userAppService.bindWechatByEmail(bindDTO));
    }

    @PostMapping("/refresh")
    public ApiResponseDTO<UserTokenDTO> refresh(@Valid @RequestBody UserRefreshTokenDTO userRefreshTokenDTO) {
        return ApiResponseDTO.success(userAppService.refreshAccessToken(userRefreshTokenDTO.getRefreshToken()));
    }

    @PostMapping("/logout")
    public ApiResponseDTO<String> logout(@Valid @RequestBody UserLogoutDTO userLogoutDTO) {
        userAppService.logout(userLogoutDTO.getRefreshToken());
        return ApiResponseDTO.success("logged out");
    }

    @PostMapping("/password/reset")
    public ApiResponseDTO<String> resetPassword(@Valid @RequestBody UserResetPasswordDTO userResetPasswordDTO) {
        userAppService.resetPasswordByEmail(userResetPasswordDTO);
        return ApiResponseDTO.success("password reset success");
    }

    @PostMapping("/captchas/email/send")
    public ApiResponseDTO<String> sendEmailCaptcha(@Valid @RequestBody EmailCaptchaSendDTO emailCaptchaSendDTO) {
        captchaAppService.sendEmailCaptcha(emailCaptchaSendDTO.getEmail(), emailCaptchaSendDTO.getScene());
        return ApiResponseDTO.success("sent");
    }

    @PostMapping("/captchas/email/verify")
    public ApiResponseDTO<Boolean> verifyEmailCaptcha(@Valid @RequestBody EmailCaptchaVerifyDTO emailCaptchaVerifyDTO) {
        boolean verified = captchaAppService.verifyEmailCaptcha(
                emailCaptchaVerifyDTO.getEmail(), emailCaptchaVerifyDTO.getCode());
        return ApiResponseDTO.success(verified);
    }
}


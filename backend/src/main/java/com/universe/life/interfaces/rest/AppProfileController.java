package com.universe.life.interfaces.rest;

import com.universe.life.application.service.UserAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.UserDetailDTO;
import com.universe.life.interfaces.rest.dto.UserProfileUpdateDTO;
import com.universe.life.interfaces.rest.dto.app.AppPayPasswordSetDTO;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/profile")
public class AppProfileController {

    private final UserAppService userAppService;
    private final SecurityUserContext securityUserContext;

    public AppProfileController(UserAppService userAppService, SecurityUserContext securityUserContext) {
        this.userAppService = userAppService;
        this.securityUserContext = securityUserContext;
    }

    @GetMapping
    public ApiResponseDTO<UserDetailDTO> profile(@RequestParam(defaultValue = "20") int tradeLimit) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(userAppService.queryUserDetail(currentUserId, tradeLimit));
    }

    @PutMapping
    public ApiResponseDTO<String> updateProfile(@Valid @RequestBody UserProfileUpdateDTO userProfileUpdateDTO) {
        userProfileUpdateDTO.setUserId(securityUserContext.requireUserId());
        userAppService.updateUserProfile(userProfileUpdateDTO);
        return ApiResponseDTO.success("profile updated");
    }

    @PostMapping("/pay-password")
    public ApiResponseDTO<String> setPayPassword(@Valid @RequestBody AppPayPasswordSetDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        userAppService.setPayPasswordWithCaptcha(currentUserId, request.getPayPassword(), request.getCaptchaCode());
        return ApiResponseDTO.success("pay password updated");
    }

    @PostMapping("/pay-password/captcha/send")
    public ApiResponseDTO<String> sendPayPasswordCaptcha() {
        Long currentUserId = securityUserContext.requireUserId();
        userAppService.sendPayPasswordCaptcha(currentUserId);
        return ApiResponseDTO.success("sent");
    }
}


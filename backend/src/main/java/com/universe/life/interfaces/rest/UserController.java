package com.universe.life.interfaces.rest;

import com.universe.life.application.service.UserAppService;
import com.universe.life.application.service.dto.UserTokenDTO;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.UserLoginDTO;
import com.universe.life.interfaces.rest.dto.UserLogoutDTO;
import com.universe.life.interfaces.rest.dto.UserRefreshTokenDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import com.universe.life.interfaces.rest.dto.UserResetPasswordDTO;
import com.universe.life.interfaces.rest.dto.UserChangePasswordDTO;
import com.universe.life.interfaces.rest.dto.UserDetailDTO;
import com.universe.life.interfaces.rest.dto.UserProfileUpdateDTO;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserAppService userAppService;

    public UserController(UserAppService userAppService) {
        this.userAppService = userAppService;
    }

    @PostMapping("/register")
    public ApiResponseDTO<Long> registerUser(@Valid @RequestBody UserRegisterDTO userRegisterDTO) {
        return ApiResponseDTO.success(userAppService.registerUser(userRegisterDTO));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponseDTO<UserTokenDTO>> loginUser(@Valid @RequestBody UserLoginDTO userLoginDTO) {
        return ResponseEntity.ok()
                .header("Deprecation", "true")
                .header(HttpHeaders.LINK, "</api/auth/login>; rel=\"successor-version\"")
                .body(ApiResponseDTO.success(userAppService.loginUser(userLoginDTO)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponseDTO<UserTokenDTO>> refreshToken(@Valid @RequestBody UserRefreshTokenDTO userRefreshTokenDTO) {
        return ResponseEntity.ok()
                .header("Deprecation", "true")
                .header(HttpHeaders.LINK, "</api/auth/refresh>; rel=\"successor-version\"")
                .body(ApiResponseDTO.success(userAppService.refreshAccessToken(userRefreshTokenDTO.getRefreshToken())));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponseDTO<String>> logout(@Valid @RequestBody UserLogoutDTO userLogoutDTO) {
        userAppService.logout(userLogoutDTO.getRefreshToken());
        return ResponseEntity.ok()
                .header("Deprecation", "true")
                .header(HttpHeaders.LINK, "</api/auth/logout>; rel=\"successor-version\"")
                .body(ApiResponseDTO.success("logged out"));
    }

    @PostMapping("/password/reset")
    public ResponseEntity<ApiResponseDTO<String>> resetPassword(@Valid @RequestBody UserResetPasswordDTO userResetPasswordDTO) {
        userAppService.resetPasswordByEmail(userResetPasswordDTO);
        return ResponseEntity.ok()
                .header("Deprecation", "true")
                .header(HttpHeaders.LINK, "</api/auth/password/reset>; rel=\"successor-version\"")
                .body(ApiResponseDTO.success("password reset success"));
    }

    @PostMapping("/password/change")
    public ApiResponseDTO<String> changePassword(@Valid @RequestBody UserChangePasswordDTO userChangePasswordDTO) {
        userAppService.changePassword(userChangePasswordDTO);
        return ApiResponseDTO.success("password changed");
    }

    @PutMapping("/profile")
    public ApiResponseDTO<String> updateProfile(@Valid @RequestBody UserProfileUpdateDTO userProfileUpdateDTO) {
        userAppService.updateUserProfile(userProfileUpdateDTO);
        return ApiResponseDTO.success("profile updated");
    }

    @GetMapping("/{userId}/detail")
    public ApiResponseDTO<UserDetailDTO> queryUserDetail(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "20") int tradeLimit) {
        return ApiResponseDTO.success(userAppService.queryUserDetail(userId, tradeLimit));
    }
}


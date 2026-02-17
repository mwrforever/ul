package com.universe.life.interfaces.controller;

import com.universe.life.application.dto.AuthTokensDTO;
import com.universe.life.application.dto.UserLoginDTO;
import com.universe.life.application.dto.UserRegisterDTO;
import com.universe.life.application.service.AuthAppService;
import com.universe.life.interfaces.vo.Result;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthAppService authAppService;

    @PostMapping("/register")
    public Result<AuthTokensDTO> register(@Valid @RequestBody UserRegisterDTO registerDTO) {
        return Result.success(authAppService.register(registerDTO));
    }

    @PostMapping("/login")
    public Result<AuthTokensDTO> login(@Valid @RequestBody UserLoginDTO loginDTO) {
        return Result.success(authAppService.login(loginDTO));
    }

    @PostMapping("/refresh")
    public Result<AuthTokensDTO> refresh(@RequestHeader("Authorization") String refreshToken) {
        String token = refreshToken.substring(7);
        return Result.success(authAppService.refreshToken(token));
    }

    @PostMapping("/logout")
    public Result<Void> logout(@RequestAttribute Long userId) {
        authAppService.logout(userId);
        return Result.success();
    }
}

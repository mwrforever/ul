package com.universe.life.application.service.dto;

import java.util.List;

public record UserTokenDTO(
        String accessToken,
        String refreshToken,
        Long userId,
        List<String> roles,
        List<String> permissions) {
}


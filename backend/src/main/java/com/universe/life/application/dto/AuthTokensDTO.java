package com.universe.life.application.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthTokensDTO {

    private String accessToken;
    private String refreshToken;
    private Long userId;
    private String username;
}

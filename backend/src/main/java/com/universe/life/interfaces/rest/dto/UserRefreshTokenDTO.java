package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;

public class UserRefreshTokenDTO {
    @NotBlank
    private String refreshToken;

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
}

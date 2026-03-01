package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


@Data
public class UserLogoutDTO {
    @NotBlank
    private String refreshToken;
}


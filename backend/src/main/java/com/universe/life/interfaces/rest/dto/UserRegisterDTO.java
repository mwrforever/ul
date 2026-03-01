package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class UserRegisterDTO {
    @NotBlank
    private String username;

    @NotBlank
    private String password;

    private String email;
    private String phone;
}


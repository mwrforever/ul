package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserProfileUpdateDTO {
    @NotNull
    private Long userId;

    @Email
    private String email;
    private String phone;
    private String avatarUrl;
}


package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;


    @NotBlank
    @Email
    private String email;

    private CaptchaScene scene;
}


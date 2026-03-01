package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


@Data
public class AppPayPasswordSetDTO {
    @NotBlank
    private String payPassword;
    @NotBlank
    private String captchaCode;
}


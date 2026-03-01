package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


@Data
public class AppOrderProgressDTO {
    @NotBlank
    private String content;
}


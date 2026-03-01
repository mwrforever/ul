package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class OrderProgressSubmitDTO {
    @NotNull
    private Long workerUserId;

    @NotBlank
    private String content;
}


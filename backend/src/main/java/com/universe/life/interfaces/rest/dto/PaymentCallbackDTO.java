package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;


    @NotNull
    private Long paymentId;

    @NotBlank
    private String paymentStatus;
}


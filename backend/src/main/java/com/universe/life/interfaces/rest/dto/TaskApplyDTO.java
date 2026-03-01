package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;


    @NotNull
    private Long taskId;

    @NotNull
    private Long workerUserId;
}


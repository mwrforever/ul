package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AppTaskApplyDTO {
    @NotNull
    private Long taskId;
}


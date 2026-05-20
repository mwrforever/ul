package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AppealContinueDTO {
    @NotNull
    private Long staffUserId;
    @NotBlank
    private String processNote;
}

package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AppealProcessDTO {
    @NotBlank
    private String processResult;
    @NotBlank
    private String processNote;
    @NotNull
    private Long staffUserId;

}


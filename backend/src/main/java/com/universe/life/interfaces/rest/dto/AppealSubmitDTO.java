package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.Data;

@Data
public class AppealSubmitDTO {
    @NotNull
    private Long orderId;
    @NotNull
    private Long userId;
    @NotBlank
    private String appealType;
    @NotBlank
    private String reason;
    private List<String> evidenceUrls;

}


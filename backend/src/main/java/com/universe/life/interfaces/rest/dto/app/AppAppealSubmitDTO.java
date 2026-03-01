package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.Data;

@Data
public class AppAppealSubmitDTO {
    @NotNull
    private Long orderId;
    @NotBlank
    private String appealType;
    @NotBlank
    private String reason;
    private List<String> evidenceUrls;
}


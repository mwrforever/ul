package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class AppTaskPublishDTO {
    @NotBlank
    private String title;
    @NotBlank
    private String description;
    @NotBlank
    private String category;
    @NotNull
    @DecimalMin("0.0001")
    private BigDecimal rewardAmount;
    @NotNull
    @Future
    private LocalDateTime deadline;
    @NotNull
    private Integer maxApplyCount;
}


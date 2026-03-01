package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskPublishDTO {
    @NotNull
    private Long publisherUserId;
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


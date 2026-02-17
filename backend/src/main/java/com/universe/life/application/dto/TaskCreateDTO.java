package com.universe.life.application.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class TaskCreateDTO {

    @NotBlank(message = "任务标题不能为空")
    private String title;

    @NotBlank(message = "任务描述不能为空")
    private String description;

    @NotNull(message = "分类ID不能为空")
    private Long categoryId;

    @NotNull(message = "悬赏金额不能为空")
    @DecimalMin(value = "0.01", message = "悬赏金额最小为0.01")
    private BigDecimal rewardAmount;

    @NotNull(message = "最大接单人数不能为空")
    @Min(value = 1, message = "最大接单人数最小为1")
    @Max(value = 100, message = "最大接单人数最大为100")
    private Integer maxAcceptors;

    @NotNull(message = "截止时间不能为空")
    private LocalDateTime deadline;
}

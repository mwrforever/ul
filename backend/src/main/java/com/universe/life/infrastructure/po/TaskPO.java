package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_task")
public class TaskPO extends BaseEntity {

    private String title;

    private String description;

    private Long categoryId;

    private Long publisherId;

    private BigDecimal rewardAmount;

    private BigDecimal depositAmount;

    private LocalDateTime deadline;

    private Integer maxAcceptors;

    private Integer currentAcceptors;

    private String status;

    private String rejectReason;

    private Integer viewCount;
}

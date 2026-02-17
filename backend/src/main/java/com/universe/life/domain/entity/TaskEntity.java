package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class TaskEntity extends BaseEntity {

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

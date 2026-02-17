package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class TaskApplyEntity extends BaseEntity {

    private Long taskId;

    private Long applicantId;

    private String status;

    private String rejectReason;

    private LocalDateTime applyTime;

    private LocalDateTime approveTime;
}

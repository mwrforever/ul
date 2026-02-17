package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class OrderEntity extends BaseEntity {

    private String orderNo;

    private Long taskId;

    private Long publisherId;

    private Long acceptorId;

    private BigDecimal amount;

    private String status;

    private LocalDateTime applyTime;

    private LocalDateTime approveTime;

    private LocalDateTime submitTime;

    private LocalDateTime confirmTime;

    private LocalDateTime finishTime;
}

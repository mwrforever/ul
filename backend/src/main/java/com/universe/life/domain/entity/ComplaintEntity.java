package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class ComplaintEntity extends BaseEntity {

    private Long orderId;

    private Long complainantId;

    private Long respondentId;

    private String complaintType;

    private String reason;

    private String status;

    private String result;

    private LocalDateTime resultTime;
}

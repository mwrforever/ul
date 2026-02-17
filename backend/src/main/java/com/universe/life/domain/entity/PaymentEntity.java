package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class PaymentEntity extends BaseEntity {

    private String paymentNo;

    private Long userId;

    private BigDecimal amount;

    private String paymentMethod;

    private String paymentType;

    private String status;

    private String tradeNo;

    private String notifyData;

    private LocalDateTime notifyTime;
}

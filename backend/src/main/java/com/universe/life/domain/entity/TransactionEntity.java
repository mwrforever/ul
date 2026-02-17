package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class TransactionEntity extends BaseEntity {

    private String transactionNo;

    private Long userId;

    private String type;

    private BigDecimal amount;

    private BigDecimal beforeBalance;

    private BigDecimal afterBalance;

    private Long orderId;

    private String status;

    private String remark;
}

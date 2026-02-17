package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_payment")
public class PaymentPO extends BaseEntity {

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

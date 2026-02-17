package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_transaction")
public class TransactionPO extends BaseEntity {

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

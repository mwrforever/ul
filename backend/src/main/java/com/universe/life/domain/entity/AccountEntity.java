package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
public class AccountEntity extends BaseEntity {

    private Long userId;

    private BigDecimal balance;

    private BigDecimal frozenBalance;

    private BigDecimal totalIncome;

    private BigDecimal totalExpense;
}

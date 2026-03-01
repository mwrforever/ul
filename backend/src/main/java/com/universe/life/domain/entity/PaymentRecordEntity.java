package com.universe.life.domain.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentRecordEntity {

    private Long id;
    private Long userId;
    private Long orderId;
    private String paymentType;
    private String bizType;
    private BigDecimal amount;
    private String status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof PaymentRecordEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "PaymentRecordEntity{id=" + id + ", orderId=" + orderId + ", amount=" + amount + "}";
    }
}


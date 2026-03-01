package com.universe.life.domain.entity;

import com.universe.life.domain.enums.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OrderEntity {

    private Long id;
    private Long taskId;
    private Long publisherUserId;
    private Long workerUserId;
    private BigDecimal amount;
    private OrderStatus status;
    private LocalDateTime applyTime;
    private LocalDateTime approveTime;
    private LocalDateTime submitTime;
    private LocalDateTime completeTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof OrderEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "OrderEntity{id=" + id + ", taskId=" + taskId + ", status=" + status + "}";
    }
}


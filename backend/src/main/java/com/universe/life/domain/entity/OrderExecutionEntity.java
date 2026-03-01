package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OrderExecutionEntity {

    private Long id;
    private Long orderId;
    private Long operatorUserId;
    private String executionType;
    private String content;
    private String attachmentUrl;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof OrderExecutionEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "OrderExecutionEntity{id=" + id + ", orderId=" + orderId + ", executionType='" + executionType + "'}";
    }
}


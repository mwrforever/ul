package com.universe.life.domain.entity;

import com.universe.life.domain.enums.AppealStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AppealEntity {

    private Long id;
    private Long orderId;
    private Long applicantUserId;
    private String appealType;
    private String reason;
    private String evidenceUrls;
    private AppealStatus status;
    private Long assignedStaffUserId;
    private BigDecimal requirementAmount;
    private BigDecimal actualPaidAmount;
    private String processResult;
    private String processNote;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof AppealEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "AppealEntity{id=" + id + ", orderId=" + orderId + ", status=" + status + "}";
    }
}


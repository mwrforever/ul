package com.universe.life.domain.entity;

import com.universe.life.domain.enums.AppealStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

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

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Long getApplicantUserId() { return applicantUserId; }
    public void setApplicantUserId(Long applicantUserId) { this.applicantUserId = applicantUserId; }
    public String getAppealType() { return appealType; }
    public void setAppealType(String appealType) { this.appealType = appealType; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getEvidenceUrls() { return evidenceUrls; }
    public void setEvidenceUrls(String evidenceUrls) { this.evidenceUrls = evidenceUrls; }
    public AppealStatus getStatus() { return status; }
    public void setStatus(AppealStatus status) { this.status = status; }
    public Long getAssignedStaffUserId() { return assignedStaffUserId; }
    public void setAssignedStaffUserId(Long assignedStaffUserId) { this.assignedStaffUserId = assignedStaffUserId; }
    public BigDecimal getRequirementAmount() { return requirementAmount; }
    public void setRequirementAmount(BigDecimal requirementAmount) { this.requirementAmount = requirementAmount; }
    public BigDecimal getActualPaidAmount() { return actualPaidAmount; }
    public void setActualPaidAmount(BigDecimal actualPaidAmount) { this.actualPaidAmount = actualPaidAmount; }
    public String getProcessResult() { return processResult; }
    public void setProcessResult(String processResult) { this.processResult = processResult; }
    public String getProcessNote() { return processNote; }
    public void setProcessNote(String processNote) { this.processNote = processNote; }
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
    public Integer getDeleted() { return deleted; }
    public void setDeleted(Integer deleted) { this.deleted = deleted; }
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }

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

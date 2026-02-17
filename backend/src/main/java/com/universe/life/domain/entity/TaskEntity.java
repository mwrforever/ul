package com.universe.life.domain.entity;

import com.universe.life.domain.enums.TaskStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

public class TaskEntity {

    private Long id;
    private Long publisherUserId;
    private String title;
    private String description;
    private String category;
    private BigDecimal rewardAmount;
    private BigDecimal depositAmount;
    private LocalDateTime deadline;
    private Integer maxApplyCount;
    private Integer currentApplyCount;
    private TaskStatus status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPublisherUserId() { return publisherUserId; }
    public void setPublisherUserId(Long publisherUserId) { this.publisherUserId = publisherUserId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getRewardAmount() { return rewardAmount; }
    public void setRewardAmount(BigDecimal rewardAmount) { this.rewardAmount = rewardAmount; }
    public BigDecimal getDepositAmount() { return depositAmount; }
    public void setDepositAmount(BigDecimal depositAmount) { this.depositAmount = depositAmount; }
    public LocalDateTime getDeadline() { return deadline; }
    public void setDeadline(LocalDateTime deadline) { this.deadline = deadline; }
    public Integer getMaxApplyCount() { return maxApplyCount; }
    public void setMaxApplyCount(Integer maxApplyCount) { this.maxApplyCount = maxApplyCount; }
    public Integer getCurrentApplyCount() { return currentApplyCount; }
    public void setCurrentApplyCount(Integer currentApplyCount) { this.currentApplyCount = currentApplyCount; }
    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }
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
        if (!(o instanceof TaskEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "TaskEntity{id=" + id + ", title='" + title + "', status=" + status + "}";
    }
}

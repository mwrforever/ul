package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;

public class NotificationEntity {

    private Long id;
    private Long userId;
    private String targetType;
    private Long targetId;
    private String clientType;
    private String title;
    private String content;
    private Integer popupFlag;
    private LocalDateTime expireTime;
    private Integer readFlag;
    private LocalDateTime readTime;
    private Integer dismissedFlag;
    private LocalDateTime dismissedTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }
    public Long getTargetId() { return targetId; }
    public void setTargetId(Long targetId) { this.targetId = targetId; }
    public String getClientType() { return clientType; }
    public void setClientType(String clientType) { this.clientType = clientType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public Integer getPopupFlag() { return popupFlag; }
    public void setPopupFlag(Integer popupFlag) { this.popupFlag = popupFlag; }
    public LocalDateTime getExpireTime() { return expireTime; }
    public void setExpireTime(LocalDateTime expireTime) { this.expireTime = expireTime; }
    public Integer getReadFlag() { return readFlag; }
    public void setReadFlag(Integer readFlag) { this.readFlag = readFlag; }
    public LocalDateTime getReadTime() { return readTime; }
    public void setReadTime(LocalDateTime readTime) { this.readTime = readTime; }
    public Integer getDismissedFlag() { return dismissedFlag; }
    public void setDismissedFlag(Integer dismissedFlag) { this.dismissedFlag = dismissedFlag; }
    public LocalDateTime getDismissedTime() { return dismissedTime; }
    public void setDismissedTime(LocalDateTime dismissedTime) { this.dismissedTime = dismissedTime; }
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
        if (!(o instanceof NotificationEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "NotificationEntity{id=" + id + ", userId=" + userId + ", targetType=" + targetType + "}";
    }
}

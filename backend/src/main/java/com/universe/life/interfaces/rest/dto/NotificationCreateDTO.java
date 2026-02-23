package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class NotificationCreateDTO {
    private Long userId;
    private String targetType;
    private Long targetId;
    private String clientType;
    @NotBlank
    private String title;
    @NotBlank
    private String content;
    private Integer popupFlag;
    private LocalDateTime expireTime;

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
}

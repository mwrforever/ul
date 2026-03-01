package com.universe.life.domain.entity;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.Objects;

@Data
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


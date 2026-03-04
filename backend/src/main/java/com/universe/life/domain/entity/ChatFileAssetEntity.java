package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatFileAssetEntity {
    private Long id;
    private String sessionId;
    private Long uploaderUserId;
    private String tempBucket;
    private String tempObjectKey;
    private String formalBucket;
    private String formalObjectKey;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private String status;
    private LocalDateTime commitTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Long createBy;
    private Long updateBy;
    private Integer deleted;
    private Integer version;

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof ChatFileAssetEntity that)) {
            return false;
        }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}


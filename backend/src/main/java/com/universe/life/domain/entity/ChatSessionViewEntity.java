package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatSessionViewEntity {

    private Long id;
    private String sessionId;
    private Long userId;
    private Integer topFlag;
    private Integer muteFlag;
    private Long lastReadSeq;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private Integer deletedView;
    private String customName;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;

    @Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof ChatSessionViewEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "ChatSessionViewEntity{id=" + id + ", sessionId='" + sessionId + "', userId=" + userId + "}";
    }
}


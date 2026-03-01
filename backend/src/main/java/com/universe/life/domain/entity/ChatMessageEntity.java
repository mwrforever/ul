package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatMessageEntity {

    private Long id;
    private String sessionId;
    private Long senderId;
    private String content;
    private Long seq;
    private LocalDateTime createTime;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof ChatMessageEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() { return Objects.hash(id); }

    @Override
    public String toString() {
        return "ChatMessageEntity{id=" + id + ", sessionId='" + sessionId + "', seq=" + seq + "}";
    }
}


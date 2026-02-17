package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class ChatSessionEntity extends BaseEntity {

    private String sessionType;

    private String name;

    private String avatar;

    private String lastMessage;

    private java.time.LocalDateTime lastMessageTime;
}

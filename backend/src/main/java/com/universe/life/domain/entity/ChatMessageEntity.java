package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class ChatMessageEntity extends BaseEntity {

    private Long sessionId;

    private Long senderId;

    private String messageType;

    private String content;

    private Long seq;

    private Boolean isRecalled;
}

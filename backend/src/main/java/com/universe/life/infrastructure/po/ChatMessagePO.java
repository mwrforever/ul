package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_chat_message")
public class ChatMessagePO extends BaseEntity {

    private Long sessionId;

    private Long senderId;

    private String messageType;

    private String content;

    private Long seq;

    private Boolean isRecalled;
}

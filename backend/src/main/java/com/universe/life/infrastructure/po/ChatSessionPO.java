package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_chat_session")
public class ChatSessionPO extends BaseEntity {

    private String sessionType;

    private String name;

    private String avatar;

    private String lastMessage;

    private LocalDateTime lastMessageTime;
}

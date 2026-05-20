package com.universe.life.infrastructure.persistence.po;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@TableName("universe_life_chat_session_view")
@Getter
@Setter
public class ChatSessionViewPO {

    @TableId(type = IdType.AUTO)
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
    @TableLogic
    private Integer deleted;
    @Version
    private Integer version;
}


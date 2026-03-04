package com.universe.life.infrastructure.persistence.po;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@TableName("universe_life_chat_file_asset")
@Getter
@Setter
public class ChatFileAssetPO {
    @TableId(type = IdType.AUTO)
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
    @TableLogic
    private Integer deleted;
    @Version
    private Integer version;
}


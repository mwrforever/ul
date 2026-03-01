package com.universe.life.infrastructure.persistence.po;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@TableName("universe_life_task_info")
@Getter
@Setter
public class TaskPO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long publisherUserId;
    private String title;
    private String description;
    private String category;
    private BigDecimal rewardAmount;
    private BigDecimal depositAmount;
    private LocalDateTime deadline;
    private Integer maxApplyCount;
    private Integer currentApplyCount;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    @TableLogic
    private Integer deleted;
    private Integer version;
}


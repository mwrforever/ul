package com.universe.life.infrastructure.persistence.po;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.Version;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@TableName("universe_life_trade_order")
@Getter
@Setter
public class OrderPO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long taskId;
    private Long publisherUserId;
    private Long workerUserId;
    private BigDecimal amount;
    private Integer status;
    private LocalDateTime applyTime;
    private LocalDateTime approveTime;
    private LocalDateTime submitTime;
    private LocalDateTime completeTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    @TableLogic
    private Integer deleted;
    @Version
    private Integer version;
}


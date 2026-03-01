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

@TableName("universe_life_trade_appeal")
@Getter
@Setter
public class AppealPO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long orderId;
    private Long applicantUserId;
    private String appealType;
    private String reason;
    private String evidenceUrls;
    private Integer status;
    private Long assignedStaffUserId;
    private BigDecimal requirementAmount;
    private BigDecimal actualPaidAmount;
    private String processResult;
    private String processNote;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    @TableLogic
    private Integer deleted;
    @Version
    private Integer version;
}


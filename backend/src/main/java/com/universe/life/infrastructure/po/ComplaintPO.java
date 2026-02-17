package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_complaint")
public class ComplaintPO extends BaseEntity {

    private Long orderId;

    private Long complainantId;

    private Long respondentId;

    private String complaintType;

    private String reason;

    private String status;

    private String result;

    private LocalDateTime resultTime;
}

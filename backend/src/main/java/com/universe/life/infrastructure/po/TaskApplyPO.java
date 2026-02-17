package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_task_apply")
public class TaskApplyPO extends BaseEntity {

    private Long taskId;

    private Long applicantId;

    private String status;

    private String rejectReason;

    private LocalDateTime applyTime;

    private LocalDateTime approveTime;
}

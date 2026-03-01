package com.universe.life.infrastructure.persistence.po;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.Version;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@TableName("universe_life_org_department")
@Getter
@Setter
public class DepartmentPO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long parentId;
    private String departmentName;
    private Long leaderUserId;
    private Integer sortNo;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    @TableLogic
    private Integer deleted;
    @Version
    private Integer version;
}


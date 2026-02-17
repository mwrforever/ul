package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_task_category")
public class TaskCategoryPO extends BaseEntity {

    private Long parentId;

    private String categoryName;

    private String icon;

    private Integer sort;
}

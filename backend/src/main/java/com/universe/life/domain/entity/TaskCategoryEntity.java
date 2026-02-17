package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class TaskCategoryEntity extends BaseEntity {

    private Long parentId;

    private String categoryName;

    private String icon;

    private Integer sort;
}

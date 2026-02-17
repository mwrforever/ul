package com.universe.life.infrastructure.po;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 收藏持久化对象
 * 遵循阿里云DDD规范：基础设施层负责数据持久化
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("universe_life_favorite")
public class FavoritePO extends BaseEntity {

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 任务ID
     */
    private Long taskId;
}

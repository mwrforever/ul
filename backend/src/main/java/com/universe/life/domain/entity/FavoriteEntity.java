package com.universe.life.domain.entity;

import com.universe.life.infrastructure.po.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 收藏领域实体
 * 遵循阿里云DDD规范：领域层只包含业务逻辑，不涉及技术实现细节
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class FavoriteEntity extends BaseEntity {

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 任务ID
     */
    private Long taskId;

    /**
     * 关联的任务实体（非持久化字段，用于展示）
     */
    private TaskEntity task;

    /**
     * 检查是否是同一用户的收藏
     *
     * @param userId 用户ID
     * @return 是否匹配
     */
    public boolean belongsTo(Long userId) {
        return this.userId != null && this.userId.equals(userId);
    }

    /**
     * 检查是否收藏了指定任务
     *
     * @param taskId 任务ID
     * @return 是否匹配
     */
    public boolean isFavoriteOf(Long taskId) {
        return this.taskId != null && this.taskId.equals(taskId);
    }
}

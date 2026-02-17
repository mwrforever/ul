package com.universe.life.application.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 收藏数据传输对象
 * 遵循阿里云DDD规范：应用层DTO用于前后端数据交互
 */
@Data
public class FavoriteDTO {

    /**
     * 收藏ID
     */
    private Long id;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 任务ID
     */
    private Long taskId;

    /**
     * 任务标题
     */
    private String taskTitle;

    /**
     * 任务描述
     */
    private String taskDescription;

    /**
     * 分类ID
     */
    private Long categoryId;

    /**
     * 分类名称
     */
    private String categoryName;

    /**
     * 悬赏金额
     */
    private BigDecimal rewardAmount;

    /**
     * 任务状态
     */
    private String taskStatus;

    /**
     * 浏览次数
     */
    private Integer viewCount;

    /**
     * 发布者ID
     */
    private Long publisherId;

    /**
     * 发布者昵称
     */
    private String publisherNickname;

    /**
     * 发布者头像
     */
    private String publisherAvatar;

    /**
     * 收藏时间
     */
    private LocalDateTime createTime;
}

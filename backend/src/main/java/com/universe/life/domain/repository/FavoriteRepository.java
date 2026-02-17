package com.universe.life.domain.repository;

import com.universe.life.domain.entity.FavoriteEntity;

import java.util.List;

/**
 * 收藏仓储接口
 * 遵循阿里云DDD规范：领域层定义仓储接口，由基础设施层实现
 */
public interface FavoriteRepository {

    /**
     * 保存收藏记录
     *
     * @param favoriteEntity 收藏实体
     * @return 保存后的实体
     */
    FavoriteEntity save(FavoriteEntity favoriteEntity);

    /**
     * 根据ID删除收藏
     *
     * @param id 收藏ID
     */
    void deleteById(Long id);

    /**
     * 根据用户ID和任务ID删除收藏
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     */
    void deleteByUserIdAndTaskId(Long userId, Long taskId);

    /**
     * 根据ID查询收藏
     *
     * @param id 收藏ID
     * @return 收藏实体
     */
    FavoriteEntity findById(Long id);

    /**
     * 根据用户ID查询收藏列表
     *
     * @param userId 用户ID
     * @return 收藏列表
     */
    List<FavoriteEntity> findByUserId(Long userId);

    /**
     * 分页查询用户收藏列表
     *
     * @param userId   用户ID
     * @param page     页码
     * @param pageSize 每页大小
     * @return 收藏列表
     */
    List<FavoriteEntity> findByUserIdWithPage(Long userId, Integer page, Integer pageSize);

    /**
     * 查询用户收藏总数
     *
     * @param userId 用户ID
     * @return 收藏数量
     */
    Long countByUserId(Long userId);

    /**
     * 检查用户是否已收藏指定任务
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 是否已收藏
     */
    boolean existsByUserIdAndTaskId(Long userId, Long taskId);

    /**
     * 根据用户ID和任务ID查询收藏
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 收藏实体
     */
    FavoriteEntity findByUserIdAndTaskId(Long userId, Long taskId);
}

package com.universe.life.application.service;

import com.universe.life.application.dto.FavoriteDTO;
import com.universe.life.domain.entity.FavoriteEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.FavoriteRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 收藏应用服务
 * 遵循阿里云DDD规范：应用层负责编排领域对象、控制事务边界
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FavoriteAppService {

    private final FavoriteRepository favoriteRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    /**
     * 添加收藏
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 收藏DTO
     */
    @Transactional(rollbackFor = Exception.class)
    public FavoriteDTO addFavorite(Long userId, Long taskId) {
        // 检查任务是否存在
        TaskEntity taskEntity = taskRepository.findById(taskId);
        if (taskEntity == null) {
            throw new BusinessException(404, "任务不存在");
        }

        // 检查是否已收藏
        if (favoriteRepository.existsByUserIdAndTaskId(userId, taskId)) {
            throw new BusinessException(400, "已收藏该任务");
        }

        // 不能收藏自己发布的任务
        if (taskEntity.getPublisherId().equals(userId)) {
            throw new BusinessException(400, "不能收藏自己发布的任务");
        }

        // 创建收藏
        FavoriteEntity favoriteEntity = new FavoriteEntity();
        favoriteEntity.setUserId(userId);
        favoriteEntity.setTaskId(taskId);

        favoriteEntity = favoriteRepository.save(favoriteEntity);
        log.info("用户 {} 收藏任务 {}", userId, taskId);

        return convertToDTO(favoriteEntity, taskEntity);
    }

    /**
     * 取消收藏
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     */
    @Transactional(rollbackFor = Exception.class)
    public void removeFavorite(Long userId, Long taskId) {
        FavoriteEntity favoriteEntity = favoriteRepository.findByUserIdAndTaskId(userId, taskId);
        if (favoriteEntity == null) {
            throw new BusinessException(404, "收藏记录不存在");
        }

        favoriteRepository.deleteByUserIdAndTaskId(userId, taskId);
        log.info("用户 {} 取消收藏任务 {}", userId, taskId);
    }

    /**
     * 获取用户收藏列表
     *
     * @param userId   用户ID
     * @param page     页码
     * @param pageSize 每页大小
     * @return 收藏DTO列表
     */
    public List<FavoriteDTO> getUserFavorites(Long userId, Integer page, Integer pageSize) {
        List<FavoriteEntity> favorites = favoriteRepository.findByUserIdWithPage(userId, page, pageSize);

        return favorites.stream()
                .map(favorite -> {
                    TaskEntity taskEntity = taskRepository.findById(favorite.getTaskId());
                    return convertToDTO(favorite, taskEntity);
                })
                .collect(Collectors.toList());
    }

    /**
     * 获取用户收藏总数
     *
     * @param userId 用户ID
     * @return 收藏数量
     */
    public Long getUserFavoriteCount(Long userId) {
        return favoriteRepository.countByUserId(userId);
    }

    /**
     * 检查用户是否已收藏指定任务
     *
     * @param userId 用户ID
     * @param taskId 任务ID
     * @return 是否已收藏
     */
    public boolean isFavorite(Long userId, Long taskId) {
        return favoriteRepository.existsByUserIdAndTaskId(userId, taskId);
    }

    /**
     * 转换Entity为DTO
     */
    private FavoriteDTO convertToDTO(FavoriteEntity favoriteEntity, TaskEntity taskEntity) {
        FavoriteDTO dto = new FavoriteDTO();
        dto.setId(favoriteEntity.getId());
        dto.setUserId(favoriteEntity.getUserId());
        dto.setTaskId(favoriteEntity.getTaskId());
        dto.setCreateTime(favoriteEntity.getCreateTime());

        if (taskEntity != null) {
            dto.setTaskTitle(taskEntity.getTitle());
            dto.setTaskDescription(taskEntity.getDescription());
            dto.setCategoryId(taskEntity.getCategoryId());
            dto.setRewardAmount(taskEntity.getRewardAmount());
            dto.setTaskStatus(taskEntity.getStatus());
            dto.setViewCount(taskEntity.getViewCount());
            dto.setPublisherId(taskEntity.getPublisherId());

            // 获取发布者信息
            userRepository.findById(taskEntity.getPublisherId()).ifPresent(publisher -> {
                dto.setPublisherNickname(publisher.getNickname());
                dto.setPublisherAvatar(publisher.getAvatar());
            });
        }

        return dto;
    }
}

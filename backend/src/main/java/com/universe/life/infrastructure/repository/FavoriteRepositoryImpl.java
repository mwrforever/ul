package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.universe.life.domain.entity.FavoriteEntity;
import com.universe.life.domain.repository.FavoriteRepository;
import com.universe.life.infrastructure.mapper.FavoriteMapper;
import com.universe.life.infrastructure.po.FavoritePO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 收藏仓储实现
 * 遵循阿里云DDD规范：基础设施层实现领域层定义的仓储接口
 */
@Repository
@RequiredArgsConstructor
public class FavoriteRepositoryImpl implements FavoriteRepository {

    private final FavoriteMapper favoriteMapper;

    @Override
    public FavoriteEntity save(FavoriteEntity favoriteEntity) {
        FavoritePO favoritePO = convertToPO(favoriteEntity);
        favoriteMapper.insert(favoritePO);
        return convertToEntity(favoritePO);
    }

    @Override
    public void deleteById(Long id) {
        favoriteMapper.deleteById(id);
    }

    @Override
    public void deleteByUserIdAndTaskId(Long userId, Long taskId) {
        FavoritePO favoritePO = favoriteMapper.selectByUserIdAndTaskId(userId, taskId);
        if (favoritePO != null) {
            favoriteMapper.deleteById(favoritePO.getId());
        }
    }

    @Override
    public FavoriteEntity findById(Long id) {
        FavoritePO favoritePO = favoriteMapper.selectById(id);
        return convertToEntity(favoritePO);
    }

    @Override
    public List<FavoriteEntity> findByUserId(Long userId) {
        List<FavoritePO> list = favoriteMapper.selectList(
                new LambdaQueryWrapper<FavoritePO>()
                        .eq(FavoritePO::getUserId, userId)
                        .orderByDesc(FavoritePO::getCreateTime)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<FavoriteEntity> findByUserIdWithPage(Long userId, Integer page, Integer pageSize) {
        Page<FavoritePO> favoritePage = favoriteMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<FavoritePO>()
                        .eq(FavoritePO::getUserId, userId)
                        .orderByDesc(FavoritePO::getCreateTime)
        );
        return favoritePage.getRecords().stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public Long countByUserId(Long userId) {
        return favoriteMapper.countByUserId(userId);
    }

    @Override
    public boolean existsByUserIdAndTaskId(Long userId, Long taskId) {
        Long count = favoriteMapper.countByUserIdAndTaskId(userId, taskId);
        return count != null && count > 0;
    }

    @Override
    public FavoriteEntity findByUserIdAndTaskId(Long userId, Long taskId) {
        FavoritePO favoritePO = favoriteMapper.selectByUserIdAndTaskId(userId, taskId);
        return convertToEntity(favoritePO);
    }

    /**
     * PO转Entity
     */
    private FavoritePO convertToPO(FavoriteEntity favoriteEntity) {
        if (favoriteEntity == null) {
            return null;
        }
        FavoritePO favoritePO = new FavoritePO();
        favoritePO.setId(favoriteEntity.getId());
        favoritePO.setUserId(favoriteEntity.getUserId());
        favoritePO.setTaskId(favoriteEntity.getTaskId());
        return favoritePO;
    }

    /**
     * Entity转PO
     */
    private FavoriteEntity convertToEntity(FavoritePO favoritePO) {
        if (favoritePO == null) {
            return null;
        }
        FavoriteEntity favoriteEntity = new FavoriteEntity();
        favoriteEntity.setId(favoritePO.getId());
        favoriteEntity.setUserId(favoritePO.getUserId());
        favoriteEntity.setTaskId(favoritePO.getTaskId());
        favoriteEntity.setCreateTime(favoritePO.getCreateTime());
        favoriteEntity.setUpdateTime(favoritePO.getUpdateTime());
        favoriteEntity.setDeleted(favoritePO.getDeleted());
        favoriteEntity.setVersion(favoritePO.getVersion());
        return favoriteEntity;
    }
}

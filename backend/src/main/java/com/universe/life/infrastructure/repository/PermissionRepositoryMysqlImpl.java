package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.PermissionEntity;
import com.universe.life.domain.repository.PermissionRepository;
import com.universe.life.infrastructure.persistence.mapper.PermissionMapper;
import com.universe.life.infrastructure.persistence.po.PermissionPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class PermissionRepositoryMysqlImpl implements PermissionRepository {

    private final PermissionMapper permissionMapper;

    public PermissionRepositoryMysqlImpl(PermissionMapper permissionMapper) {
        this.permissionMapper = permissionMapper;
    }

    @Override
    public PermissionEntity save(PermissionEntity permissionEntity) {
        PermissionPO po = toPO(permissionEntity);
        if (po.getId() == null) {
            permissionMapper.insert(po);
            permissionEntity.setId(po.getId());
            return permissionEntity;
        }
        permissionMapper.updateById(po);
        return permissionEntity;
    }

    @Override
    public Optional<PermissionEntity> findById(Long id) {
        return Optional.ofNullable(toEntity(permissionMapper.selectById(id)));
    }

    @Override
    public Optional<PermissionEntity> findByPermissionCode(String permissionCode) {
        PermissionPO po = permissionMapper.selectOne(new LambdaQueryWrapper<PermissionPO>()
                .eq(PermissionPO::getPermissionCode, permissionCode)
                .last("limit 1"));
        return Optional.ofNullable(toEntity(po));
    }

    @Override
    public List<PermissionEntity> queryByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        List<PermissionPO> list = permissionMapper.selectBatchIds(ids);
        List<PermissionEntity> result = new ArrayList<>(list.size());
        for (PermissionPO item : list) {
            result.add(toEntity(item));
        }
        return result;
    }

    private PermissionPO toPO(PermissionEntity entity) {
        PermissionPO po = new PermissionPO();
        po.setId(entity.getId());
        po.setPermissionCode(entity.getPermissionCode());
        po.setPermissionName(entity.getPermissionName());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private PermissionEntity toEntity(PermissionPO po) {
        if (po == null) {
            return null;
        }
        PermissionEntity entity = new PermissionEntity();
        entity.setId(po.getId());
        entity.setPermissionCode(po.getPermissionCode());
        entity.setPermissionName(po.getPermissionName());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

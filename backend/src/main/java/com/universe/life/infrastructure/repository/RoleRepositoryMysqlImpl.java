package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.RoleEntity;
import com.universe.life.domain.repository.RoleRepository;
import com.universe.life.infrastructure.persistence.mapper.RoleMapper;
import com.universe.life.infrastructure.persistence.po.RolePO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class RoleRepositoryMysqlImpl implements RoleRepository {

    private final RoleMapper roleMapper;

    public RoleRepositoryMysqlImpl(RoleMapper roleMapper) {
        this.roleMapper = roleMapper;
    }

    @Override
    public RoleEntity save(RoleEntity roleEntity) {
        RolePO po = toPO(roleEntity);
        if (po.getId() == null) {
            roleMapper.insert(po);
            roleEntity.setId(po.getId());
            return roleEntity;
        }
        roleMapper.updateById(po);
        return roleEntity;
    }

    @Override
    public Optional<RoleEntity> findById(Long id) {
        return Optional.ofNullable(toEntity(roleMapper.selectById(id)));
    }

    @Override
    public Optional<RoleEntity> findByRoleCode(String roleCode) {
        RolePO po = roleMapper.selectOne(new LambdaQueryWrapper<RolePO>()
                .eq(RolePO::getRoleCode, roleCode)
                .last("limit 1"));
        return Optional.ofNullable(toEntity(po));
    }

    @Override
    public List<RoleEntity> queryByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        List<RolePO> list = roleMapper.selectBatchIds(ids);
        List<RoleEntity> result = new ArrayList<>(list.size());
        for (RolePO item : list) {
            result.add(toEntity(item));
        }
        return result;
    }

    private RolePO toPO(RoleEntity entity) {
        RolePO po = new RolePO();
        po.setId(entity.getId());
        po.setRoleCode(entity.getRoleCode());
        po.setRoleName(entity.getRoleName());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private RoleEntity toEntity(RolePO po) {
        if (po == null) {
            return null;
        }
        RoleEntity entity = new RoleEntity();
        entity.setId(po.getId());
        entity.setRoleCode(po.getRoleCode());
        entity.setRoleName(po.getRoleName());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

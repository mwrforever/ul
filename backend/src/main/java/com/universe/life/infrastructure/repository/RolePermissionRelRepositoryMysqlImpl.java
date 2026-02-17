package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.RolePermissionRelEntity;
import com.universe.life.domain.repository.RolePermissionRelRepository;
import com.universe.life.infrastructure.persistence.mapper.RolePermissionRelMapper;
import com.universe.life.infrastructure.persistence.po.RolePermissionRelPO;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class RolePermissionRelRepositoryMysqlImpl implements RolePermissionRelRepository {

    private final RolePermissionRelMapper rolePermissionRelMapper;

    public RolePermissionRelRepositoryMysqlImpl(RolePermissionRelMapper rolePermissionRelMapper) {
        this.rolePermissionRelMapper = rolePermissionRelMapper;
    }

    @Override
    public RolePermissionRelEntity save(RolePermissionRelEntity entity) {
        RolePermissionRelPO po = toPO(entity);
        if (po.getId() == null) {
            rolePermissionRelMapper.insert(po);
            entity.setId(po.getId());
            return entity;
        }
        rolePermissionRelMapper.updateById(po);
        return entity;
    }

    @Override
    public List<RolePermissionRelEntity> queryByRoleIds(List<Long> roleIds) {
        if (roleIds == null || roleIds.isEmpty()) {
            return List.of();
        }
        List<RolePermissionRelPO> poList = rolePermissionRelMapper.selectList(
                new LambdaQueryWrapper<RolePermissionRelPO>().in(RolePermissionRelPO::getRoleId, roleIds));
        List<RolePermissionRelEntity> result = new ArrayList<>(poList.size());
        for (RolePermissionRelPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private RolePermissionRelPO toPO(RolePermissionRelEntity entity) {
        RolePermissionRelPO po = new RolePermissionRelPO();
        po.setId(entity.getId());
        po.setRoleId(entity.getRoleId());
        po.setPermissionId(entity.getPermissionId());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private RolePermissionRelEntity toEntity(RolePermissionRelPO po) {
        RolePermissionRelEntity entity = new RolePermissionRelEntity();
        entity.setId(po.getId());
        entity.setRoleId(po.getRoleId());
        entity.setPermissionId(po.getPermissionId());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

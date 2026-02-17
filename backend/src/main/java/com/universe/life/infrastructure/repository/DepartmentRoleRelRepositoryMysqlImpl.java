package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.DepartmentRoleRelEntity;
import com.universe.life.domain.repository.DepartmentRoleRelRepository;
import com.universe.life.infrastructure.persistence.mapper.DepartmentRoleRelMapper;
import com.universe.life.infrastructure.persistence.po.DepartmentRoleRelPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class DepartmentRoleRelRepositoryMysqlImpl implements DepartmentRoleRelRepository {

    private final DepartmentRoleRelMapper departmentRoleRelMapper;

    public DepartmentRoleRelRepositoryMysqlImpl(DepartmentRoleRelMapper departmentRoleRelMapper) {
        this.departmentRoleRelMapper = departmentRoleRelMapper;
    }

    @Override
    public DepartmentRoleRelEntity saveDepartmentRoleRel(DepartmentRoleRelEntity entity) {
        DepartmentRoleRelPO po = toPO(entity);
        if (po.getId() == null) {
            departmentRoleRelMapper.insert(po);
            entity.setId(po.getId());
            return entity;
        }
        departmentRoleRelMapper.updateById(po);
        return entity;
    }

    @Override
    public Optional<DepartmentRoleRelEntity> findByDepartmentIdAndRoleCode(Long departmentId, String roleCode) {
        LambdaQueryWrapper<DepartmentRoleRelPO> wrapper = new LambdaQueryWrapper<DepartmentRoleRelPO>()
                .eq(DepartmentRoleRelPO::getDepartmentId, departmentId)
                .eq(DepartmentRoleRelPO::getRoleCode, roleCode)
                .last("limit 1");
        return Optional.ofNullable(toEntity(departmentRoleRelMapper.selectOne(wrapper)));
    }

    @Override
    public List<DepartmentRoleRelEntity> queryByDepartmentId(Long departmentId) {
        List<DepartmentRoleRelPO> poList = departmentRoleRelMapper.selectList(
                new LambdaQueryWrapper<DepartmentRoleRelPO>().eq(DepartmentRoleRelPO::getDepartmentId, departmentId));
        List<DepartmentRoleRelEntity> result = new ArrayList<>(poList.size());
        for (DepartmentRoleRelPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private DepartmentRoleRelPO toPO(DepartmentRoleRelEntity entity) {
        DepartmentRoleRelPO po = new DepartmentRoleRelPO();
        po.setId(entity.getId());
        po.setDepartmentId(entity.getDepartmentId());
        po.setRoleCode(entity.getRoleCode());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private DepartmentRoleRelEntity toEntity(DepartmentRoleRelPO po) {
        if (po == null) {
            return null;
        }
        DepartmentRoleRelEntity entity = new DepartmentRoleRelEntity();
        entity.setId(po.getId());
        entity.setDepartmentId(po.getDepartmentId());
        entity.setRoleCode(po.getRoleCode());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.DepartmentEntity;
import com.universe.life.domain.repository.DepartmentRepository;
import com.universe.life.infrastructure.persistence.mapper.DepartmentMapper;
import com.universe.life.infrastructure.persistence.po.DepartmentPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class DepartmentRepositoryMysqlImpl implements DepartmentRepository {

    private final DepartmentMapper departmentMapper;

    public DepartmentRepositoryMysqlImpl(DepartmentMapper departmentMapper) {
        this.departmentMapper = departmentMapper;
    }

    @Override
    public DepartmentEntity saveDepartment(DepartmentEntity departmentEntity) {
        DepartmentPO po = toPO(departmentEntity);
        if (po.getId() == null) {
            departmentMapper.insert(po);
            departmentEntity.setId(po.getId());
            return departmentEntity;
        }
        departmentMapper.updateById(po);
        return departmentEntity;
    }

    @Override
    public Optional<DepartmentEntity> findById(Long id) {
        return Optional.ofNullable(toEntity(departmentMapper.selectById(id)));
    }

    @Override
    public List<DepartmentEntity> queryAll() {
        List<DepartmentPO> poList = departmentMapper.selectList(
                new LambdaQueryWrapper<DepartmentPO>().orderByAsc(DepartmentPO::getSortNo, DepartmentPO::getId));
        List<DepartmentEntity> result = new ArrayList<>(poList.size());
        for (DepartmentPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private DepartmentPO toPO(DepartmentEntity entity) {
        DepartmentPO po = new DepartmentPO();
        po.setId(entity.getId());
        po.setParentId(entity.getParentId());
        po.setDepartmentName(entity.getDepartmentName());
        po.setLeaderUserId(entity.getLeaderUserId());
        po.setSortNo(entity.getSortNo());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private DepartmentEntity toEntity(DepartmentPO po) {
        if (po == null) {
            return null;
        }
        DepartmentEntity entity = new DepartmentEntity();
        entity.setId(po.getId());
        entity.setParentId(po.getParentId());
        entity.setDepartmentName(po.getDepartmentName());
        entity.setLeaderUserId(po.getLeaderUserId());
        entity.setSortNo(po.getSortNo());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

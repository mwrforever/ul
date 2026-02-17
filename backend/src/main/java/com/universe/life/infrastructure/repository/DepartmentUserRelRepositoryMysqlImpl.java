package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.DepartmentUserRelEntity;
import com.universe.life.domain.repository.DepartmentUserRelRepository;
import com.universe.life.infrastructure.persistence.mapper.DepartmentUserRelMapper;
import com.universe.life.infrastructure.persistence.po.DepartmentUserRelPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class DepartmentUserRelRepositoryMysqlImpl implements DepartmentUserRelRepository {

    private final DepartmentUserRelMapper departmentUserRelMapper;

    public DepartmentUserRelRepositoryMysqlImpl(DepartmentUserRelMapper departmentUserRelMapper) {
        this.departmentUserRelMapper = departmentUserRelMapper;
    }

    @Override
    public DepartmentUserRelEntity saveDepartmentUserRel(DepartmentUserRelEntity entity) {
        DepartmentUserRelPO po = toPO(entity);
        if (po.getId() == null) {
            departmentUserRelMapper.insert(po);
            entity.setId(po.getId());
            return entity;
        }
        departmentUserRelMapper.updateById(po);
        return entity;
    }

    @Override
    public Optional<DepartmentUserRelEntity> findByDepartmentIdAndUserId(Long departmentId, Long userId) {
        LambdaQueryWrapper<DepartmentUserRelPO> wrapper = new LambdaQueryWrapper<DepartmentUserRelPO>()
                .eq(DepartmentUserRelPO::getDepartmentId, departmentId)
                .eq(DepartmentUserRelPO::getUserId, userId)
                .last("limit 1");
        return Optional.ofNullable(toEntity(departmentUserRelMapper.selectOne(wrapper)));
    }

    @Override
    public List<DepartmentUserRelEntity> queryByDepartmentId(Long departmentId) {
        List<DepartmentUserRelPO> poList = departmentUserRelMapper.selectList(
                new LambdaQueryWrapper<DepartmentUserRelPO>().eq(DepartmentUserRelPO::getDepartmentId, departmentId));
        List<DepartmentUserRelEntity> result = new ArrayList<>(poList.size());
        for (DepartmentUserRelPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private DepartmentUserRelPO toPO(DepartmentUserRelEntity entity) {
        DepartmentUserRelPO po = new DepartmentUserRelPO();
        po.setId(entity.getId());
        po.setDepartmentId(entity.getDepartmentId());
        po.setUserId(entity.getUserId());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private DepartmentUserRelEntity toEntity(DepartmentUserRelPO po) {
        if (po == null) {
            return null;
        }
        DepartmentUserRelEntity entity = new DepartmentUserRelEntity();
        entity.setId(po.getId());
        entity.setDepartmentId(po.getDepartmentId());
        entity.setUserId(po.getUserId());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

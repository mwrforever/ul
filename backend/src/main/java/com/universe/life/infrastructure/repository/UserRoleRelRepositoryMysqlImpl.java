package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.UserRoleRelEntity;
import com.universe.life.domain.repository.UserRoleRelRepository;
import com.universe.life.infrastructure.persistence.mapper.UserRoleRelMapper;
import com.universe.life.infrastructure.persistence.po.UserRoleRelPO;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class UserRoleRelRepositoryMysqlImpl implements UserRoleRelRepository {

    private final UserRoleRelMapper userRoleRelMapper;

    public UserRoleRelRepositoryMysqlImpl(UserRoleRelMapper userRoleRelMapper) {
        this.userRoleRelMapper = userRoleRelMapper;
    }

    @Override
    public UserRoleRelEntity save(UserRoleRelEntity entity) {
        UserRoleRelPO po = toPO(entity);
        if (po.getId() == null) {
            userRoleRelMapper.insert(po);
            entity.setId(po.getId());
            return entity;
        }
        userRoleRelMapper.updateById(po);
        return entity;
    }

    @Override
    public List<UserRoleRelEntity> queryByUserId(Long userId) {
        List<UserRoleRelPO> poList = userRoleRelMapper.selectList(
                new LambdaQueryWrapper<UserRoleRelPO>().eq(UserRoleRelPO::getUserId, userId));
        List<UserRoleRelEntity> result = new ArrayList<>(poList.size());
        for (UserRoleRelPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private UserRoleRelPO toPO(UserRoleRelEntity entity) {
        UserRoleRelPO po = new UserRoleRelPO();
        po.setId(entity.getId());
        po.setUserId(entity.getUserId());
        po.setRoleId(entity.getRoleId());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private UserRoleRelEntity toEntity(UserRoleRelPO po) {
        UserRoleRelEntity entity = new UserRoleRelEntity();
        entity.setId(po.getId());
        entity.setUserId(po.getUserId());
        entity.setRoleId(po.getRoleId());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.domain.repository.OrderExecutionRepository;
import com.universe.life.infrastructure.persistence.mapper.OrderExecutionMapper;
import com.universe.life.infrastructure.persistence.po.OrderExecutionPO;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class OrderExecutionRepositoryMysqlImpl implements OrderExecutionRepository {

    private final OrderExecutionMapper orderExecutionMapper;

    public OrderExecutionRepositoryMysqlImpl(OrderExecutionMapper orderExecutionMapper) {
        this.orderExecutionMapper = orderExecutionMapper;
    }

    @Override
    public OrderExecutionEntity saveExecution(OrderExecutionEntity orderExecutionEntity) {
        OrderExecutionPO po = toPO(orderExecutionEntity);
        if (po.getId() == null) {
            orderExecutionMapper.insert(po);
            orderExecutionEntity.setId(po.getId());
            return orderExecutionEntity;
        }
        orderExecutionMapper.updateById(po);
        return orderExecutionEntity;
    }

    @Override
    public List<OrderExecutionEntity> queryByOrderId(Long orderId) {
        LambdaQueryWrapper<OrderExecutionPO> wrapper = new LambdaQueryWrapper<OrderExecutionPO>()
                .eq(OrderExecutionPO::getOrderId, orderId)
                .orderByAsc(OrderExecutionPO::getCreateTime);
        List<OrderExecutionPO> poList = orderExecutionMapper.selectList(wrapper);
        List<OrderExecutionEntity> result = new ArrayList<>(poList.size());
        for (OrderExecutionPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private OrderExecutionPO toPO(OrderExecutionEntity entity) {
        OrderExecutionPO po = new OrderExecutionPO();
        po.setId(entity.getId());
        po.setOrderId(entity.getOrderId());
        po.setOperatorUserId(entity.getOperatorUserId());
        po.setExecutionType(entity.getExecutionType());
        po.setContent(entity.getContent());
        po.setAttachmentUrl(entity.getAttachmentUrl());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private OrderExecutionEntity toEntity(OrderExecutionPO po) {
        if (po == null) {
            return null;
        }
        OrderExecutionEntity entity = new OrderExecutionEntity();
        entity.setId(po.getId());
        entity.setOrderId(po.getOrderId());
        entity.setOperatorUserId(po.getOperatorUserId());
        entity.setExecutionType(po.getExecutionType());
        entity.setContent(po.getContent());
        entity.setAttachmentUrl(po.getAttachmentUrl());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

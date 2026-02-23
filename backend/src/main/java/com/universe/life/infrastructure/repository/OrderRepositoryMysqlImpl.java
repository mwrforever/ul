package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.infrastructure.persistence.mapper.OrderMapper;
import com.universe.life.infrastructure.persistence.po.OrderPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class OrderRepositoryMysqlImpl implements OrderRepository {

    private final OrderMapper orderMapper;

    public OrderRepositoryMysqlImpl(OrderMapper orderMapper) {
        this.orderMapper = orderMapper;
    }

    @Override
    public OrderEntity saveOrder(OrderEntity orderEntity) {
        OrderPO orderPO = toOrderPO(orderEntity);
        if (orderPO.getId() == null) {
            orderMapper.insert(orderPO);
            orderEntity.setId(orderPO.getId());
            return orderEntity;
        }
        orderMapper.updateById(orderPO);
        return orderEntity;
    }

    @Override
    public Optional<OrderEntity> findById(Long id) {
        return Optional.ofNullable(toOrderEntity(orderMapper.selectById(id)));
    }

    @Override
    public List<OrderEntity> queryByUserId(Long userId) {
        LambdaQueryWrapper<OrderPO> wrapper = new LambdaQueryWrapper<OrderPO>()
                .and(w -> w.eq(OrderPO::getPublisherUserId, userId).or().eq(OrderPO::getWorkerUserId, userId));
        List<OrderPO> orderPOList = orderMapper.selectList(wrapper);
        List<OrderEntity> result = new ArrayList<>(orderPOList.size());
        for (OrderPO orderPO : orderPOList) {
            result.add(toOrderEntity(orderPO));
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryByTaskId(Long taskId) {
        LambdaQueryWrapper<OrderPO> wrapper = new LambdaQueryWrapper<OrderPO>()
                .eq(OrderPO::getTaskId, taskId)
                .orderByDesc(OrderPO::getApplyTime)
                .orderByDesc(OrderPO::getId);
        List<OrderPO> orderPOList = orderMapper.selectList(wrapper);
        List<OrderEntity> result = new ArrayList<>(orderPOList.size());
        for (OrderPO orderPO : orderPOList) {
            result.add(toOrderEntity(orderPO));
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryByTaskIdAndStatus(Long taskId, OrderStatus status) {
        if (status == null) {
            return queryByTaskId(taskId);
        }
        LambdaQueryWrapper<OrderPO> wrapper = new LambdaQueryWrapper<OrderPO>()
                .eq(OrderPO::getTaskId, taskId)
                .eq(OrderPO::getStatus, status.ordinal())
                .orderByDesc(OrderPO::getApplyTime)
                .orderByDesc(OrderPO::getId);
        List<OrderPO> orderPOList = orderMapper.selectList(wrapper);
        List<OrderEntity> result = new ArrayList<>(orderPOList.size());
        for (OrderPO orderPO : orderPOList) {
            result.add(toOrderEntity(orderPO));
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryAll() {
        List<OrderPO> orderPOList = orderMapper.selectList(new LambdaQueryWrapper<OrderPO>());
        List<OrderEntity> result = new ArrayList<>(orderPOList.size());
        for (OrderPO orderPO : orderPOList) {
            result.add(toOrderEntity(orderPO));
        }
        return result;
    }

    private OrderPO toOrderPO(OrderEntity orderEntity) {
        OrderPO orderPO = new OrderPO();
        orderPO.setId(orderEntity.getId());
        orderPO.setTaskId(orderEntity.getTaskId());
        orderPO.setPublisherUserId(orderEntity.getPublisherUserId());
        orderPO.setWorkerUserId(orderEntity.getWorkerUserId());
        orderPO.setAmount(orderEntity.getAmount());
        orderPO.setStatus(orderEntity.getStatus() == null ? null : orderEntity.getStatus().ordinal());
        orderPO.setApplyTime(orderEntity.getApplyTime());
        orderPO.setApproveTime(orderEntity.getApproveTime());
        orderPO.setSubmitTime(orderEntity.getSubmitTime());
        orderPO.setCompleteTime(orderEntity.getCompleteTime());
        orderPO.setCreateTime(orderEntity.getCreateTime());
        orderPO.setUpdateTime(orderEntity.getUpdateTime());
        orderPO.setDeleted(orderEntity.getDeleted());
        orderPO.setVersion(orderEntity.getVersion());
        return orderPO;
    }

    private OrderEntity toOrderEntity(OrderPO orderPO) {
        if (orderPO == null) {
            return null;
        }
        OrderEntity orderEntity = new OrderEntity();
        orderEntity.setId(orderPO.getId());
        orderEntity.setTaskId(orderPO.getTaskId());
        orderEntity.setPublisherUserId(orderPO.getPublisherUserId());
        orderEntity.setWorkerUserId(orderPO.getWorkerUserId());
        orderEntity.setAmount(orderPO.getAmount());
        orderEntity.setStatus(orderPO.getStatus() == null ? null : OrderStatus.values()[orderPO.getStatus()]);
        orderEntity.setApplyTime(orderPO.getApplyTime());
        orderEntity.setApproveTime(orderPO.getApproveTime());
        orderEntity.setSubmitTime(orderPO.getSubmitTime());
        orderEntity.setCompleteTime(orderPO.getCompleteTime());
        orderEntity.setCreateTime(orderPO.getCreateTime());
        orderEntity.setUpdateTime(orderPO.getUpdateTime());
        orderEntity.setDeleted(orderPO.getDeleted());
        orderEntity.setVersion(orderPO.getVersion());
        return orderEntity;
    }
}

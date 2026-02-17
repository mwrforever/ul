package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.infrastructure.mapper.OrderMapper;
import com.universe.life.infrastructure.po.OrderPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class OrderRepositoryImpl implements OrderRepository {

    private final OrderMapper orderMapper;

    @Override
    public OrderEntity save(OrderEntity orderEntity) {
        OrderPO orderPO = convertToPO(orderEntity);
        orderMapper.insert(orderPO);
        return convertToEntity(orderPO);
    }

    @Override
    public OrderEntity update(OrderEntity orderEntity) {
        OrderPO orderPO = convertToPO(orderEntity);
        orderMapper.updateById(orderPO);
        return orderEntity;
    }

    @Override
    public OrderEntity findById(Long id) {
        return convertToEntity(orderMapper.selectById(id));
    }

    @Override
    public OrderEntity findByOrderNo(String orderNo) {
        OrderPO orderPO = orderMapper.selectOne(
                new LambdaQueryWrapper<OrderPO>().eq(OrderPO::getOrderNo, orderNo)
        );
        return convertToEntity(orderPO);
    }

    @Override
    public List<OrderEntity> findByPublisherId(Long publisherId) {
        List<OrderPO> list = orderMapper.selectList(
                new LambdaQueryWrapper<OrderPO>().eq(OrderPO::getPublisherId, publisherId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<OrderEntity> findByAcceptorId(Long acceptorId) {
        List<OrderPO> list = orderMapper.selectList(
                new LambdaQueryWrapper<OrderPO>().eq(OrderPO::getAcceptorId, acceptorId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    private OrderPO convertToPO(OrderEntity entity) {
        OrderPO po = new OrderPO();
        po.setId(entity.getId());
        po.setOrderNo(entity.getOrderNo());
        po.setTaskId(entity.getTaskId());
        po.setPublisherId(entity.getPublisherId());
        po.setAcceptorId(entity.getAcceptorId());
        po.setAmount(entity.getAmount());
        po.setStatus(entity.getStatus());
        po.setApplyTime(entity.getApplyTime());
        po.setApproveTime(entity.getApproveTime());
        po.setSubmitTime(entity.getSubmitTime());
        po.setConfirmTime(entity.getConfirmTime());
        po.setFinishTime(entity.getFinishTime());
        return po;
    }

    private OrderEntity convertToEntity(OrderPO po) {
        if (po == null) return null;
        OrderEntity entity = new OrderEntity();
        entity.setId(po.getId());
        entity.setOrderNo(po.getOrderNo());
        entity.setTaskId(po.getTaskId());
        entity.setPublisherId(po.getPublisherId());
        entity.setAcceptorId(po.getAcceptorId());
        entity.setAmount(po.getAmount());
        entity.setStatus(po.getStatus());
        entity.setApplyTime(po.getApplyTime());
        entity.setApproveTime(po.getApproveTime());
        entity.setSubmitTime(po.getSubmitTime());
        entity.setConfirmTime(po.getConfirmTime());
        entity.setFinishTime(po.getFinishTime());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

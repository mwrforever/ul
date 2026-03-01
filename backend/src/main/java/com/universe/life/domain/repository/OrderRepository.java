package com.universe.life.domain.repository;

import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.enums.OrderStatus;
import java.util.List;
import java.util.Optional;

public interface OrderRepository {
    OrderEntity saveOrder(OrderEntity orderEntity);
    Optional<OrderEntity> findById(Long id);
    List<OrderEntity> queryByUserId(Long userId);
    List<OrderEntity> queryByTaskId(Long taskId);
    List<OrderEntity> queryByTaskIdAndStatus(Long taskId, OrderStatus status);
    List<OrderEntity> queryAll();
}


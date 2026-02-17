package com.universe.life.domain.repository;

import com.universe.life.domain.entity.OrderEntity;
import java.util.List;
import java.util.Optional;

public interface OrderRepository {
    OrderEntity saveOrder(OrderEntity orderEntity);
    Optional<OrderEntity> findById(Long id);
    List<OrderEntity> queryByUserId(Long userId);
    List<OrderEntity> queryAll();
}

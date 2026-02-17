package com.universe.life.domain.repository;

import com.universe.life.domain.entity.OrderEntity;

import java.util.List;

public interface OrderRepository {

    OrderEntity save(OrderEntity orderEntity);

    OrderEntity update(OrderEntity orderEntity);

    OrderEntity findById(Long id);

    OrderEntity findByOrderNo(String orderNo);

    List<OrderEntity> findByPublisherId(Long publisherId);

    List<OrderEntity> findByAcceptorId(Long acceptorId);
}

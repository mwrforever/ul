package com.universe.life.domain.repository;

import com.universe.life.domain.entity.OrderExecutionEntity;
import java.util.List;

public interface OrderExecutionRepository {
    OrderExecutionEntity saveExecution(OrderExecutionEntity orderExecutionEntity);
    List<OrderExecutionEntity> queryByOrderId(Long orderId);
}


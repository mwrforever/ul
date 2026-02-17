package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.domain.repository.OrderExecutionRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class OrderExecutionRepositoryImpl implements OrderExecutionRepository {

    private final Map<Long, OrderExecutionEntity> store = new ConcurrentHashMap<>(128);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public OrderExecutionEntity saveExecution(OrderExecutionEntity orderExecutionEntity) {
        if (orderExecutionEntity.getId() == null) {
            orderExecutionEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(orderExecutionEntity.getId(), orderExecutionEntity);
        return orderExecutionEntity;
    }

    @Override
    public List<OrderExecutionEntity> queryByOrderId(Long orderId) {
        List<OrderExecutionEntity> result = new ArrayList<>();
        for (OrderExecutionEntity item : store.values()) {
            if (orderId.equals(item.getOrderId())) {
                result.add(item);
            }
        }
        result.sort(Comparator.comparing(OrderExecutionEntity::getCreateTime));
        return result;
    }
}

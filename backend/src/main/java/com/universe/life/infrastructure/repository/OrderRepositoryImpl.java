package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.repository.OrderRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class OrderRepositoryImpl implements OrderRepository {

    private final Map<Long, OrderEntity> orderStore = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public OrderEntity saveOrder(OrderEntity orderEntity) {
        if (orderEntity.getId() == null) {
            orderEntity.setId(idGenerator.getAndIncrement());
        }
        orderStore.put(orderEntity.getId(), orderEntity);
        return orderEntity;
    }

    @Override
    public Optional<OrderEntity> findById(Long id) {
        return Optional.ofNullable(orderStore.get(id));
    }

    @Override
    public List<OrderEntity> queryByUserId(Long userId) {
        List<OrderEntity> result = new ArrayList<>();
        for (OrderEntity orderEntity : orderStore.values()) {
            if (userId.equals(orderEntity.getPublisherUserId()) || userId.equals(orderEntity.getWorkerUserId())) {
                result.add(orderEntity);
            }
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryByTaskId(Long taskId) {
        List<OrderEntity> result = new ArrayList<>();
        for (OrderEntity orderEntity : orderStore.values()) {
            if (taskId.equals(orderEntity.getTaskId())) {
                result.add(orderEntity);
            }
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryByTaskIdAndStatus(Long taskId, OrderStatus status) {
        List<OrderEntity> result = new ArrayList<>();
        for (OrderEntity orderEntity : orderStore.values()) {
            if (taskId.equals(orderEntity.getTaskId()) && status == orderEntity.getStatus()) {
                result.add(orderEntity);
            }
        }
        return result;
    }

    @Override
    public List<OrderEntity> queryAll() {
        return new ArrayList<>(orderStore.values());
    }
}



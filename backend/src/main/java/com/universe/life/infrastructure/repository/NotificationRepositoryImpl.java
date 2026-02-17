package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.domain.repository.NotificationRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class NotificationRepositoryImpl implements NotificationRepository {

    private final Map<Long, NotificationEntity> store = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public NotificationEntity saveNotification(NotificationEntity notificationEntity) {
        if (notificationEntity.getId() == null) {
            notificationEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(notificationEntity.getId(), notificationEntity);
        return notificationEntity;
    }

    @Override
    public Optional<NotificationEntity> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public List<NotificationEntity> queryByUserId(Long userId) {
        List<NotificationEntity> result = new ArrayList<>();
        for (NotificationEntity item : store.values()) {
            if (userId.equals(item.getUserId())) {
                result.add(item);
            }
        }
        result.sort(Comparator.comparing(NotificationEntity::getCreateTime).reversed());
        return result;
    }
}

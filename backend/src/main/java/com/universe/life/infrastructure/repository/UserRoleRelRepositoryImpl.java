package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.UserRoleRelEntity;
import com.universe.life.domain.repository.UserRoleRelRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class UserRoleRelRepositoryImpl implements UserRoleRelRepository {

    private final Map<Long, UserRoleRelEntity> store = new ConcurrentHashMap<>(32);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public UserRoleRelEntity save(UserRoleRelEntity userRoleRelEntity) {
        if (userRoleRelEntity.getId() == null) {
            userRoleRelEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(userRoleRelEntity.getId(), userRoleRelEntity);
        return userRoleRelEntity;
    }

    @Override
    public List<UserRoleRelEntity> queryByUserId(Long userId) {
        List<UserRoleRelEntity> result = new ArrayList<>();
        for (UserRoleRelEntity item : store.values()) {
            if (userId.equals(item.getUserId())) {
                result.add(item);
            }
        }
        return result;
    }
}

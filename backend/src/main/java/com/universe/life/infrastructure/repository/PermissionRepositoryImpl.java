package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.PermissionEntity;
import com.universe.life.domain.repository.PermissionRepository;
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
public class PermissionRepositoryImpl implements PermissionRepository {

    private final Map<Long, PermissionEntity> store = new ConcurrentHashMap<>(32);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public PermissionEntity save(PermissionEntity permissionEntity) {
        if (permissionEntity.getId() == null) {
            permissionEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(permissionEntity.getId(), permissionEntity);
        return permissionEntity;
    }

    @Override
    public Optional<PermissionEntity> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public Optional<PermissionEntity> findByPermissionCode(String permissionCode) {
        return store.values().stream().filter(item -> permissionCode.equals(item.getPermissionCode())).findFirst();
    }

    @Override
    public List<PermissionEntity> queryByIds(List<Long> ids) {
        List<PermissionEntity> result = new ArrayList<>();
        for (Long id : ids) {
            PermissionEntity item = store.get(id);
            if (item != null) {
                result.add(item);
            }
        }
        return result;
    }
}

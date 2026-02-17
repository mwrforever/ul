package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.RolePermissionRelEntity;
import com.universe.life.domain.repository.RolePermissionRelRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class RolePermissionRelRepositoryImpl implements RolePermissionRelRepository {

    private final Map<Long, RolePermissionRelEntity> store = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public RolePermissionRelEntity save(RolePermissionRelEntity rolePermissionRelEntity) {
        if (rolePermissionRelEntity.getId() == null) {
            rolePermissionRelEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(rolePermissionRelEntity.getId(), rolePermissionRelEntity);
        return rolePermissionRelEntity;
    }

    @Override
    public List<RolePermissionRelEntity> queryByRoleIds(List<Long> roleIds) {
        Set<Long> roleIdSet = new HashSet<>(roleIds);
        List<RolePermissionRelEntity> result = new ArrayList<>();
        for (RolePermissionRelEntity item : store.values()) {
            if (roleIdSet.contains(item.getRoleId())) {
                result.add(item);
            }
        }
        return result;
    }
}

package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.RoleEntity;
import com.universe.life.domain.repository.RoleRepository;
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
public class RoleRepositoryImpl implements RoleRepository {

    private final Map<Long, RoleEntity> store = new ConcurrentHashMap<>(16);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public RoleEntity save(RoleEntity roleEntity) {
        if (roleEntity.getId() == null) {
            roleEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(roleEntity.getId(), roleEntity);
        return roleEntity;
    }

    @Override
    public Optional<RoleEntity> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public Optional<RoleEntity> findByRoleCode(String roleCode) {
        return store.values().stream().filter(item -> roleCode.equals(item.getRoleCode())).findFirst();
    }

    @Override
    public List<RoleEntity> queryByIds(List<Long> ids) {
        List<RoleEntity> result = new ArrayList<>();
        for (Long id : ids) {
            RoleEntity item = store.get(id);
            if (item != null) {
                result.add(item);
            }
        }
        return result;
    }
}

package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.DepartmentUserRelEntity;
import com.universe.life.domain.repository.DepartmentUserRelRepository;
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
public class DepartmentUserRelRepositoryImpl implements DepartmentUserRelRepository {

    private final Map<Long, DepartmentUserRelEntity> store = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public DepartmentUserRelEntity saveDepartmentUserRel(DepartmentUserRelEntity departmentUserRelEntity) {
        if (departmentUserRelEntity.getId() == null) {
            departmentUserRelEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(departmentUserRelEntity.getId(), departmentUserRelEntity);
        return departmentUserRelEntity;
    }

    @Override
    public Optional<DepartmentUserRelEntity> findByDepartmentIdAndUserId(Long departmentId, Long userId) {
        return store.values().stream()
                .filter(item -> departmentId.equals(item.getDepartmentId()) && userId.equals(item.getUserId()))
                .findFirst();
    }

    @Override
    public List<DepartmentUserRelEntity> queryByDepartmentId(Long departmentId) {
        List<DepartmentUserRelEntity> result = new ArrayList<>();
        for (DepartmentUserRelEntity item : store.values()) {
            if (departmentId.equals(item.getDepartmentId())) {
                result.add(item);
            }
        }
        return result;
    }
}

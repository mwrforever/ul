package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.DepartmentEntity;
import com.universe.life.domain.repository.DepartmentRepository;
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
public class DepartmentRepositoryImpl implements DepartmentRepository {

    private final Map<Long, DepartmentEntity> store = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public DepartmentEntity saveDepartment(DepartmentEntity departmentEntity) {
        if (departmentEntity.getId() == null) {
            departmentEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(departmentEntity.getId(), departmentEntity);
        return departmentEntity;
    }

    @Override
    public Optional<DepartmentEntity> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public List<DepartmentEntity> queryAll() {
        return new ArrayList<>(store.values());
    }
}

package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.DepartmentRoleRelEntity;
import com.universe.life.domain.repository.DepartmentRoleRelRepository;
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
public class DepartmentRoleRelRepositoryImpl implements DepartmentRoleRelRepository {

    private final Map<Long, DepartmentRoleRelEntity> store = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public DepartmentRoleRelEntity saveDepartmentRoleRel(DepartmentRoleRelEntity departmentRoleRelEntity) {
        if (departmentRoleRelEntity.getId() == null) {
            departmentRoleRelEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(departmentRoleRelEntity.getId(), departmentRoleRelEntity);
        return departmentRoleRelEntity;
    }

    @Override
    public Optional<DepartmentRoleRelEntity> findByDepartmentIdAndRoleCode(Long departmentId, String roleCode) {
        return store.values().stream()
                .filter(item -> departmentId.equals(item.getDepartmentId()) && roleCode.equals(item.getRoleCode()))
                .findFirst();
    }

    @Override
    public List<DepartmentRoleRelEntity> queryByDepartmentId(Long departmentId) {
        List<DepartmentRoleRelEntity> result = new ArrayList<>();
        for (DepartmentRoleRelEntity item : store.values()) {
            if (departmentId.equals(item.getDepartmentId())) {
                result.add(item);
            }
        }
        return result;
    }
}

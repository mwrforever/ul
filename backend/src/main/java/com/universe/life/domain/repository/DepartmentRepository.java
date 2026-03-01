package com.universe.life.domain.repository;

import com.universe.life.domain.entity.DepartmentEntity;
import java.util.List;
import java.util.Optional;

public interface DepartmentRepository {
    DepartmentEntity saveDepartment(DepartmentEntity departmentEntity);
    Optional<DepartmentEntity> findById(Long id);
    List<DepartmentEntity> queryAll();
}


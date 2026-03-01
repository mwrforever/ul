package com.universe.life.domain.repository;

import com.universe.life.domain.entity.DepartmentUserRelEntity;
import java.util.List;
import java.util.Optional;

public interface DepartmentUserRelRepository {
    DepartmentUserRelEntity saveDepartmentUserRel(DepartmentUserRelEntity departmentUserRelEntity);
    Optional<DepartmentUserRelEntity> findByDepartmentIdAndUserId(Long departmentId, Long userId);
    List<DepartmentUserRelEntity> queryByDepartmentId(Long departmentId);
}


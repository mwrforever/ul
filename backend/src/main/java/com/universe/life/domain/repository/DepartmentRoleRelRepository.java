package com.universe.life.domain.repository;

import com.universe.life.domain.entity.DepartmentRoleRelEntity;
import java.util.List;
import java.util.Optional;

public interface DepartmentRoleRelRepository {
    DepartmentRoleRelEntity saveDepartmentRoleRel(DepartmentRoleRelEntity departmentRoleRelEntity);
    Optional<DepartmentRoleRelEntity> findByDepartmentIdAndRoleCode(Long departmentId, String roleCode);
    List<DepartmentRoleRelEntity> queryByDepartmentId(Long departmentId);
}


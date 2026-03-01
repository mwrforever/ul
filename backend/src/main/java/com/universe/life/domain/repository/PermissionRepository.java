package com.universe.life.domain.repository;

import com.universe.life.domain.entity.PermissionEntity;
import java.util.List;
import java.util.Optional;

public interface PermissionRepository {

    PermissionEntity save(PermissionEntity permissionEntity);

    Optional<PermissionEntity> findById(Long id);

    Optional<PermissionEntity> findByPermissionCode(String permissionCode);

    List<PermissionEntity> queryByIds(List<Long> ids);
}


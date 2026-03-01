package com.universe.life.domain.repository;

import com.universe.life.domain.entity.RolePermissionRelEntity;
import java.util.List;

public interface RolePermissionRelRepository {

    RolePermissionRelEntity save(RolePermissionRelEntity rolePermissionRelEntity);

    List<RolePermissionRelEntity> queryByRoleIds(List<Long> roleIds);
}


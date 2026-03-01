package com.universe.life.domain.repository;

import com.universe.life.domain.entity.RoleEntity;
import java.util.List;
import java.util.Optional;

public interface RoleRepository {

    RoleEntity save(RoleEntity roleEntity);

    Optional<RoleEntity> findById(Long id);

    Optional<RoleEntity> findByRoleCode(String roleCode);

    List<RoleEntity> queryByIds(List<Long> ids);
}


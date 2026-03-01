package com.universe.life.domain.repository;

import com.universe.life.domain.entity.UserRoleRelEntity;
import java.util.List;

public interface UserRoleRelRepository {

    UserRoleRelEntity save(UserRoleRelEntity userRoleRelEntity);

    List<UserRoleRelEntity> queryByUserId(Long userId);
}


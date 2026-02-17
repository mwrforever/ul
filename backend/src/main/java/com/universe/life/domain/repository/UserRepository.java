package com.universe.life.domain.repository;

import com.universe.life.domain.entity.UserEntity;
import java.util.Optional;

public interface UserRepository {
    UserEntity saveUser(UserEntity userEntity);
    Optional<UserEntity> findByUsername(String username);
    Optional<UserEntity> findByEmail(String email);
    Optional<UserEntity> findByWechatOpenId(String wechatOpenId);
    Optional<UserEntity> findById(Long id);
}

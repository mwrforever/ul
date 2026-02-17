package com.universe.life.domain.repository;

import com.universe.life.domain.entity.UserEntity;

import java.util.Optional;

public interface UserRepository {

    UserEntity save(UserEntity userEntity);

    void update(UserEntity userEntity);

    Optional<UserEntity> findById(Long id);

    Optional<UserEntity> findByUsername(String username);

    Optional<UserEntity> findByPhone(String phone);

    Optional<UserEntity> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByPhone(String phone);

    boolean existsByEmail(String email);
}

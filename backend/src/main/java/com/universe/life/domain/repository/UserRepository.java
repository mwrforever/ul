package com.universe.life.domain.repository;

import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.UserEntity;
import java.math.BigDecimal;
import java.util.Optional;

public interface UserRepository {
    UserEntity saveUser(UserEntity userEntity);
    Optional<UserEntity> findByUsername(String username);
    Optional<UserEntity> findByEmail(String email);
    Optional<UserEntity> findByWechatOpenId(String wechatOpenId);
    Optional<UserEntity> findById(Long id);
    void increaseBalance(Long userId, BigDecimal amount);
    boolean decreaseBalanceIfEnough(Long userId, BigDecimal amount);
    PageResultDTO<UserEntity> pageUsers(long pageNo, long pageSize, String keyword);
    void deleteById(Long id);
}


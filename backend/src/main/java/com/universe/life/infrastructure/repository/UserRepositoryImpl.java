package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.mapper.UserMapper;
import com.universe.life.infrastructure.po.UserPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class UserRepositoryImpl implements UserRepository {

    private final UserMapper userMapper;

    @Override
    public UserEntity save(UserEntity userEntity) {
        UserPO userPO = convertToPO(userEntity);
        userMapper.insert(userPO);
        return convertToEntity(userPO);
    }

    @Override
    public void update(UserEntity userEntity) {
        UserPO userPO = convertToPO(userEntity);
        userMapper.updateById(userPO);
    }

    @Override
    public Optional<UserEntity> findById(Long id) {
        UserPO userPO = userMapper.selectById(id);
        return Optional.ofNullable(userPO).map(this::convertToEntity);
    }

    @Override
    public Optional<UserEntity> findByUsername(String username) {
        UserPO userPO = userMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("username", username)
        );
        return Optional.ofNullable(userPO).map(this::convertToEntity);
    }

    @Override
    public Optional<UserEntity> findByPhone(String phone) {
        UserPO userPO = userMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("phone", phone)
        );
        return Optional.ofNullable(userPO).map(this::convertToEntity);
    }

    @Override
    public Optional<UserEntity> findByEmail(String email) {
        UserPO userPO = userMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("email", email)
        );
        return Optional.ofNullable(userPO).map(this::convertToEntity);
    }

    @Override
    public boolean existsByUsername(String username) {
        return userMapper.selectCount(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("username", username)
        ) > 0;
    }

    @Override
    public boolean existsByPhone(String phone) {
        return userMapper.selectCount(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("phone", phone)
        ) > 0;
    }

    @Override
    public boolean existsByEmail(String email) {
        return userMapper.selectCount(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<UserPO>()
                        .eq("email", email)
        ) > 0;
    }

    private UserPO convertToPO(UserEntity userEntity) {
        UserPO userPO = new UserPO();
        userPO.setId(userEntity.getId());
        userPO.setUsername(userEntity.getUsername());
        userPO.setPassword(userEntity.getPassword());
        userPO.setNickname(userEntity.getNickname());
        userPO.setEmail(userEntity.getEmail());
        userPO.setPhone(userEntity.getPhone());
        userPO.setAvatar(userEntity.getAvatar());
        userPO.setStatus(userEntity.getStatus());
        userPO.setCreditScore(userEntity.getCreditScore());
        return userPO;
    }

    private UserEntity convertToEntity(UserPO userPO) {
        UserEntity userEntity = new UserEntity();
        userEntity.setId(userPO.getId());
        userEntity.setUsername(userPO.getUsername());
        userEntity.setPassword(userPO.getPassword());
        userEntity.setNickname(userPO.getNickname());
        userEntity.setEmail(userPO.getEmail());
        userEntity.setPhone(userPO.getPhone());
        userEntity.setAvatar(userPO.getAvatar());
        userEntity.setStatus(userPO.getStatus());
        userEntity.setCreditScore(userPO.getCreditScore());
        userEntity.setCreateTime(userPO.getCreateTime());
        userEntity.setUpdateTime(userPO.getUpdateTime());
        userEntity.setDeleted(userPO.getDeleted());
        userEntity.setVersion(userPO.getVersion());
        return userEntity;
    }
}

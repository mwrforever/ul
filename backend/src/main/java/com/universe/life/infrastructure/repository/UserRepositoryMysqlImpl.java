package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.persistence.mapper.UserMapper;
import com.universe.life.infrastructure.persistence.po.UserPO;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class UserRepositoryMysqlImpl implements UserRepository {

    private final UserMapper userMapper;

    public UserRepositoryMysqlImpl(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    @Override
    public UserEntity saveUser(UserEntity userEntity) {
        UserPO userPO = toUserPO(userEntity);
        if (userPO.getId() == null) {
            userMapper.insert(userPO);
            userEntity.setId(userPO.getId());
            return userEntity;
        }
        // Avoid MyBatis-Plus optimistic-lock placeholder mismatch in current setup.
        userPO.setVersion(null);
        userMapper.updateById(userPO);
        return userEntity;
    }

    @Override
    public Optional<UserEntity> findByUsername(String username) {
        LambdaQueryWrapper<UserPO> wrapper = new LambdaQueryWrapper<UserPO>()
                .eq(UserPO::getUsername, username)
                .last("limit 1");
        UserPO userPO = userMapper.selectOne(wrapper);
        return Optional.ofNullable(toUserEntity(userPO));
    }

    @Override
    public Optional<UserEntity> findByEmail(String email) {
        LambdaQueryWrapper<UserPO> wrapper = new LambdaQueryWrapper<UserPO>()
                .eq(UserPO::getEmail, email)
                .last("limit 1");
        UserPO userPO = userMapper.selectOne(wrapper);
        return Optional.ofNullable(toUserEntity(userPO));
    }

    @Override
    public Optional<UserEntity> findByWechatOpenId(String wechatOpenId) {
        LambdaQueryWrapper<UserPO> wrapper = new LambdaQueryWrapper<UserPO>()
                .eq(UserPO::getWechatOpenId, wechatOpenId)
                .last("limit 1");
        UserPO userPO = userMapper.selectOne(wrapper);
        return Optional.ofNullable(toUserEntity(userPO));
    }

    @Override
    public Optional<UserEntity> findById(Long id) {
        UserPO userPO = userMapper.selectById(id);
        return Optional.ofNullable(toUserEntity(userPO));
    }

    private UserPO toUserPO(UserEntity userEntity) {
        UserPO userPO = new UserPO();
        userPO.setId(userEntity.getId());
        userPO.setUsername(userEntity.getUsername());
        userPO.setPasswordHash(userEntity.getPasswordHash());
        userPO.setEmail(userEntity.getEmail());
        userPO.setPhone(userEntity.getPhone());
        userPO.setWechatOpenId(userEntity.getWechatOpenId());
        userPO.setAvatarUrl(userEntity.getAvatarUrl());
        userPO.setCreditScore(userEntity.getCreditScore());
        userPO.setCreateTime(userEntity.getCreateTime());
        userPO.setUpdateTime(userEntity.getUpdateTime());
        userPO.setDeleted(userEntity.getDeleted());
        userPO.setVersion(userEntity.getVersion());
        return userPO;
    }

    private UserEntity toUserEntity(UserPO userPO) {
        if (userPO == null) {
            return null;
        }
        UserEntity userEntity = new UserEntity();
        userEntity.setId(userPO.getId());
        userEntity.setUsername(userPO.getUsername());
        userEntity.setPasswordHash(userPO.getPasswordHash());
        userEntity.setEmail(userPO.getEmail());
        userEntity.setPhone(userPO.getPhone());
        userEntity.setWechatOpenId(userPO.getWechatOpenId());
        userEntity.setAvatarUrl(userPO.getAvatarUrl());
        userEntity.setCreditScore(userPO.getCreditScore());
        userEntity.setCreateTime(userPO.getCreateTime());
        userEntity.setUpdateTime(userPO.getUpdateTime());
        userEntity.setDeleted(userPO.getDeleted());
        userEntity.setVersion(userPO.getVersion());
        return userEntity;
    }
}

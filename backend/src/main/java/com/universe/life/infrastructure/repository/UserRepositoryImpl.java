package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class UserRepositoryImpl implements UserRepository {

    private final Map<Long, UserEntity> userStore = new ConcurrentHashMap<>(16);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public UserEntity saveUser(UserEntity userEntity) {
        if (userEntity.getId() == null) {
            userEntity.setId(idGenerator.getAndIncrement());
        }
        userStore.put(userEntity.getId(), userEntity);
        return userEntity;
    }

    @Override
    public Optional<UserEntity> findByUsername(String username) {
        return userStore.values().stream().filter(user -> username.equals(user.getUsername())).findFirst();
    }

    @Override
    public Optional<UserEntity> findByEmail(String email) {
        return userStore.values().stream().filter(user -> email.equals(user.getEmail())).findFirst();
    }

    @Override
    public Optional<UserEntity> findByWechatOpenId(String wechatOpenId) {
        return userStore.values().stream()
                .filter(user -> wechatOpenId.equals(user.getWechatOpenId()))
                .findFirst();
    }

    @Override
    public Optional<UserEntity> findById(Long id) {
        return Optional.ofNullable(userStore.get(id));
    }
}



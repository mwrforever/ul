package com.universe.life.infrastructure.repository;

import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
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

    @Override
    public void increaseBalance(Long userId, BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            return;
        }
        userStore.computeIfPresent(userId, (id, user) -> {
            BigDecimal current = user.getBalanceAmount() == null ? BigDecimal.ZERO : user.getBalanceAmount();
            user.setBalanceAmount(current.add(amount));
            return user;
        });
    }

    @Override
    public boolean decreaseBalanceIfEnough(Long userId, BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            return true;
        }
        UserEntity userEntity = userStore.get(userId);
        if (userEntity == null) {
            return false;
        }
        BigDecimal current = userEntity.getBalanceAmount() == null ? BigDecimal.ZERO : userEntity.getBalanceAmount();
        if (current.compareTo(amount) < 0) {
            return false;
        }
        userEntity.setBalanceAmount(current.subtract(amount));
        userStore.put(userId, userEntity);
        return true;
    }

    @Override
    public PageResultDTO<UserEntity> pageUsers(long pageNo, long pageSize, String keyword) {
        long safePageNo = Math.max(1, pageNo);
        long safePageSize = Math.max(1, Math.min(200, pageSize));

        List<UserEntity> allUsers = userStore.values().stream()
                .filter(user -> user.getDeleted() == null || user.getDeleted() == 0)
                .filter(user -> matchesKeyword(user, keyword))
                .sorted(Comparator.comparing(UserEntity::getId, Comparator.reverseOrder()))
                .toList();

        int fromIndex = (int) Math.min((safePageNo - 1) * safePageSize, allUsers.size());
        int toIndex = (int) Math.min(fromIndex + safePageSize, allUsers.size());
        List<UserEntity> records = allUsers.subList(fromIndex, toIndex);

        return new PageResultDTO<>(safePageNo, safePageSize, allUsers.size(), records);
    }

    @Override
    public void deleteById(Long id) {
        UserEntity userEntity = userStore.get(id);
        if (userEntity == null) {
            return;
        }
        userEntity.setDeleted(1);
        userStore.put(id, userEntity);
    }

    private boolean matchesKeyword(UserEntity user, String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return true;
        }
        String term = keyword.trim().toLowerCase();
        return containsIgnoreCase(user.getUsername(), term)
                || containsIgnoreCase(user.getEmail(), term)
                || containsIgnoreCase(user.getPhone(), term);
    }

    private boolean containsIgnoreCase(String source, String term) {
        return source != null && source.toLowerCase().contains(term);
    }
}



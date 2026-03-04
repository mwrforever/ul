package com.universe.life.infrastructure.storage.cos;

import com.universe.life.domain.repository.ChatFileProcessLockRepository;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RedisChatFileProcessLockRepository implements ChatFileProcessLockRepository {
    private static final String COMMIT_LOCK_PREFIX = "ul:file:commit:lock:";
    private static final Duration LOCK_TTL = Duration.ofSeconds(30);

    private final StringRedisTemplate stringRedisTemplate;

    public RedisChatFileProcessLockRepository(StringRedisTemplate stringRedisTemplate) {
        this.stringRedisTemplate = stringRedisTemplate;
    }

    @Override
    public boolean tryLockCommit(String tempObjectKey) {
        // 使用 Redis SETNX 做轻量级互斥，避免同一临时文件被重复迁移。
        return Boolean.TRUE.equals(
                stringRedisTemplate.opsForValue().setIfAbsent(COMMIT_LOCK_PREFIX + tempObjectKey, "1", LOCK_TTL));
    }

    @Override
    public void unlockCommit(String tempObjectKey) {
        stringRedisTemplate.delete(COMMIT_LOCK_PREFIX + tempObjectKey);
    }
}


package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.domain.repository.ChatRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class ChatRepositoryImpl implements ChatRepository {

    private final Map<Long, ChatMessageEntity> messageStore = new ConcurrentHashMap<>(128);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public ChatMessageEntity saveMessage(ChatMessageEntity chatMessageEntity) {
        if (chatMessageEntity.getId() == null) {
            chatMessageEntity.setId(idGenerator.getAndIncrement());
        }
        messageStore.put(chatMessageEntity.getId(), chatMessageEntity);
        return chatMessageEntity;
    }

    @Override
    public List<ChatMessageEntity> queryBySessionId(String sessionId, int pageNo, int pageSize) {
        List<ChatMessageEntity> result = new ArrayList<>();
        for (ChatMessageEntity entity : messageStore.values()) {
            if (sessionId.equals(entity.getSessionId())) {
                result.add(entity);
            }
        }
        result.sort(Comparator.comparing(ChatMessageEntity::getSeq));
        int from = Math.max((pageNo - 1) * pageSize, 0);
        int to = Math.min(from + pageSize, result.size());
        if (from >= to) {
            return new ArrayList<>();
        }
        return result.subList(from, to);
    }

    @Override
    public long queryLastSeq(String sessionId) {
        long max = 0L;
        for (ChatMessageEntity entity : messageStore.values()) {
            if (!sessionId.equals(entity.getSessionId())) {
                continue;
            }
            if (entity.getSeq() != null && entity.getSeq() > max) {
                max = entity.getSeq();
            }
        }
        return max;
    }

    @Override
    public int countBySessionAfterSeq(String sessionId, long seq) {
        int count = 0;
        for (ChatMessageEntity entity : messageStore.values()) {
            if (!sessionId.equals(entity.getSessionId())) {
                continue;
            }
            if (entity.getSeq() != null && entity.getSeq() > seq) {
                count++;
            }
        }
        return count;
    }
}



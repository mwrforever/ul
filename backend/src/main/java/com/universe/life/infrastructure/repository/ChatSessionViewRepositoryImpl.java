package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.ChatSessionViewEntity;
import com.universe.life.domain.repository.ChatSessionViewRepository;
import java.util.ArrayList;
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
public class ChatSessionViewRepositoryImpl implements ChatSessionViewRepository {

    private final Map<Long, ChatSessionViewEntity> store = new ConcurrentHashMap<>(128);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public ChatSessionViewEntity saveSessionView(ChatSessionViewEntity chatSessionViewEntity) {
        if (chatSessionViewEntity.getId() == null) {
            chatSessionViewEntity.setId(idGenerator.getAndIncrement());
        }
        store.put(chatSessionViewEntity.getId(), chatSessionViewEntity);
        return chatSessionViewEntity;
    }

    @Override
    public Optional<ChatSessionViewEntity> findBySessionIdAndUserId(String sessionId, Long userId) {
        return store.values().stream()
                .filter(item -> sessionId.equals(item.getSessionId()) && userId.equals(item.getUserId()))
                .findFirst();
    }

    @Override
    public List<ChatSessionViewEntity> queryByUserId(Long userId) {
        List<ChatSessionViewEntity> result = new ArrayList<>();
        for (ChatSessionViewEntity item : store.values()) {
            if (userId.equals(item.getUserId())) {
                result.add(item);
            }
        }
        result.sort(Comparator
                .comparing(ChatSessionViewEntity::getTopFlag, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(ChatSessionViewEntity::getLastMessageTime, Comparator.nullsLast(Comparator.reverseOrder())));
        return result;
    }

    @Override
    public List<ChatSessionViewEntity> queryBySessionId(String sessionId) {
        List<ChatSessionViewEntity> result = new ArrayList<>();
        for (ChatSessionViewEntity item : store.values()) {
            if (sessionId.equals(item.getSessionId())) {
                result.add(item);
            }
        }
        return result;
    }
}

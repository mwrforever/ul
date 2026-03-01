package com.universe.life.domain.repository;

import com.universe.life.domain.entity.ChatSessionViewEntity;
import java.util.List;
import java.util.Optional;

public interface ChatSessionViewRepository {
    ChatSessionViewEntity saveSessionView(ChatSessionViewEntity chatSessionViewEntity);
    Optional<ChatSessionViewEntity> findBySessionIdAndUserId(String sessionId, Long userId);
    List<ChatSessionViewEntity> queryByUserId(Long userId);
    List<ChatSessionViewEntity> queryBySessionId(String sessionId);
}


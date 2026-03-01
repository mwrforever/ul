package com.universe.life.domain.repository;

import com.universe.life.domain.entity.ChatMessageEntity;
import java.util.List;

public interface ChatRepository {
    ChatMessageEntity saveMessage(ChatMessageEntity chatMessageEntity);
    List<ChatMessageEntity> queryBySessionId(String sessionId, int pageNo, int pageSize);
    long queryLastSeq(String sessionId);
    int countBySessionAfterSeq(String sessionId, long seq);
}


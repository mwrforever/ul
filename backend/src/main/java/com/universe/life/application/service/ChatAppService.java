package com.universe.life.application.service;

import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.domain.entity.ChatSessionEntity;
import com.universe.life.infrastructure.mapper.ChatMessageMapper;
import com.universe.life.infrastructure.po.ChatMessagePO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatAppService {

    private final ChatMessageMapper chatMessageMapper;
    private final AtomicLong seqGenerator = new AtomicLong(1);

    public ChatMessageEntity sendMessage(Long sessionId, Long senderId, String messageType, String content) {
        ChatMessagePO messagePO = new ChatMessagePO();
        messagePO.setSessionId(sessionId);
        messagePO.setSenderId(senderId);
        messagePO.setMessageType(messageType);
        messagePO.setContent(content);
        messagePO.setSeq(seqGenerator.getAndIncrement());
        messagePO.setIsRecalled(false);
        
        chatMessageMapper.insert(messagePO);

        log.info("消息发送: sessionId={}, senderId={}", sessionId, senderId);
        
        return convertToEntity(messagePO);
    }

    public List<ChatMessageEntity> getMessages(Long sessionId, Integer page, Integer pageSize) {
        List<ChatMessagePO> messages = chatMessageMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ChatMessagePO>()
                        .eq("session_id", sessionId)
                        .orderByDesc("create_time")
                        .last("LIMIT " + (page - 1) * pageSize + "," + pageSize)
        );
        return messages.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    public List<ChatSessionEntity> getUserSessions(Long userId) {
        return List.of();
    }

    public ChatSessionEntity createPrivateSession(Long userId1, Long userId2) {
        return null;
    }

    private ChatMessageEntity convertToEntity(ChatMessagePO po) {
        if (po == null) return null;
        ChatMessageEntity entity = new ChatMessageEntity();
        entity.setId(po.getId());
        entity.setSessionId(po.getSessionId());
        entity.setSenderId(po.getSenderId());
        entity.setMessageType(po.getMessageType());
        entity.setContent(po.getContent());
        entity.setSeq(po.getSeq());
        entity.setIsRecalled(po.getIsRecalled());
        return entity;
    }
}

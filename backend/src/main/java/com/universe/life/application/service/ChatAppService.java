package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.domain.entity.ChatSessionViewEntity;
import com.universe.life.domain.repository.ChatRepository;
import com.universe.life.domain.repository.ChatSessionViewRepository;
import com.universe.life.interfaces.rest.dto.ChatSessionDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DuplicateKeyException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class ChatAppService {
    private static final Logger log = LoggerFactory.getLogger(ChatAppService.class);

    private static final int MAX_SESSION_ID_LENGTH = 64;
    private static final int MAX_MESSAGE_CONTENT_LENGTH = 10000;

    private final ChatRepository chatRepository;
    private final ChatSessionViewRepository chatSessionViewRepository;

    public ChatAppService(ChatRepository chatRepository, ChatSessionViewRepository chatSessionViewRepository) {
        this.chatRepository = chatRepository;
        this.chatSessionViewRepository = chatSessionViewRepository;
    }

    public ChatMessageEntity sendMessage(ChatSendDTO chatSendDTO) {
        String sessionId = chatSendDTO.getSessionId();
        Long senderId = chatSendDTO.getSenderId();
        String content = chatSendDTO.getContent();
        validateSendPayload(sessionId, senderId, content);
        ensureSenderCanSend(sessionId, senderId);

        ChatMessageEntity chatMessageEntity = new ChatMessageEntity();
        chatMessageEntity.setSessionId(sessionId.trim());
        chatMessageEntity.setSenderId(senderId);
        chatMessageEntity.setContent(content.trim());
        chatMessageEntity.setCreateTime(LocalDateTime.now());
        for (int attempt = 1; attempt <= 3; attempt++) {
            chatMessageEntity.setSeq(resolveNextSeq(chatMessageEntity.getSessionId(), chatSendDTO.getLastSeq()));
            try {
                ChatMessageEntity saved = chatRepository.saveMessage(chatMessageEntity);
                updateSessionViewsAfterMessage(saved);
                return saved;
            } catch (DuplicateKeyException duplicateKeyException) {
                log.warn("chat message seq conflict, sessionId={}, senderId={}, seq={}, attempt={}",
                        chatMessageEntity.getSessionId(), senderId, chatMessageEntity.getSeq(), attempt, duplicateKeyException);
            } catch (DataAccessException dataAccessException) {
                throw new BizException(500, ErrorMessageConstants.CHAT_SEND_FAILED);
            }
        }
        throw new BizException(500, ErrorMessageConstants.CHAT_SEND_FAILED);
    }

    public List<ChatMessageEntity> queryMessageList(String sessionId, int pageNo, int pageSize) {
        return chatRepository.queryBySessionId(sessionId, pageNo, pageSize);
    }

    public String joinSession(ChatSessionJoinDTO chatSessionJoinDTO) {
        ChatSessionViewEntity sessionView = findOrInitSessionView(chatSessionJoinDTO.getSessionId(), chatSessionJoinDTO.getUserId());
        sessionView.setDeletedView(0);
        sessionView.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(sessionView);
        return "joined";
    }

    public List<ChatSessionDTO> querySessionList(Long userId) {
        List<ChatSessionViewEntity> viewList = chatSessionViewRepository.queryByUserId(userId);
        List<ChatSessionDTO> result = new ArrayList<>(viewList.size());
        for (ChatSessionViewEntity view : viewList) {
            if (view.getDeletedView() != null && view.getDeletedView() == 1) {
                continue;
            }
            long lastReadSeq = view.getLastReadSeq() == null ? 0L : view.getLastReadSeq();
            int unread = chatRepository.countBySessionAfterSeq(view.getSessionId(), lastReadSeq);
            result.add(new ChatSessionDTO(
                    view.getSessionId(),
                    view.getUserId(),
                    view.getTopFlag(),
                    view.getMuteFlag(),
                    view.getLastReadSeq(),
                    unread,
                    view.getLastMessage(),
                    view.getLastMessageTime(),
                    view.getCustomName()));
        }
        result.sort(Comparator
                .comparing(ChatSessionDTO::topFlag, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(ChatSessionDTO::lastMessageTime, Comparator.nullsLast(Comparator.reverseOrder())));
        return result;
    }

    public String markRead(String sessionId, Long userId, Long lastReadSeq) {
        ChatSessionViewEntity view = findOrInitSessionView(sessionId, userId);
        long actualSeq = lastReadSeq == null ? chatRepository.queryLastSeq(sessionId) : lastReadSeq;
        view.setLastReadSeq(actualSeq);
        view.setDeletedView(0);
        view.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(view);
        return "read";
    }

    public String setTopFlag(String sessionId, Long userId, Integer topFlag) {
        ChatSessionViewEntity view = findOrInitSessionView(sessionId, userId);
        view.setTopFlag(topFlag);
        view.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(view);
        return "top updated";
    }

    public String setMuteFlag(String sessionId, Long userId, Integer muteFlag) {
        ChatSessionViewEntity view = findOrInitSessionView(sessionId, userId);
        view.setMuteFlag(muteFlag);
        view.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(view);
        return "mute updated";
    }

    public String deleteSessionView(String sessionId, Long userId) {
        ChatSessionViewEntity view = findOrInitSessionView(sessionId, userId);
        view.setDeletedView(1);
        view.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(view);
        return "deleted";
    }

    public String setCustomName(String sessionId, Long userId, String customName) {
        ChatSessionViewEntity view = findOrInitSessionView(sessionId, userId);
        view.setCustomName(customName);
        view.setUpdateTime(LocalDateTime.now());
        chatSessionViewRepository.saveSessionView(view);
        return "custom name updated";
    }

    private void updateSessionViewsAfterMessage(ChatMessageEntity saved) {
        List<ChatSessionViewEntity> sessionViewList = chatSessionViewRepository.queryBySessionId(saved.getSessionId());
        if (sessionViewList.isEmpty()) {
            ChatSessionViewEntity senderView = initSessionView(saved.getSessionId(), saved.getSenderId());
            senderView.setLastReadSeq(saved.getSeq());
            senderView.setLastMessage(saved.getContent());
            senderView.setLastMessageTime(saved.getCreateTime());
            chatSessionViewRepository.saveSessionView(senderView);
            return;
        }
        for (ChatSessionViewEntity view : sessionViewList) {
            view.setLastMessage(saved.getContent());
            view.setLastMessageTime(saved.getCreateTime());
            view.setUpdateTime(LocalDateTime.now());
            if (saved.getSenderId().equals(view.getUserId())) {
                view.setLastReadSeq(saved.getSeq());
            }
            chatSessionViewRepository.saveSessionView(view);
        }
    }

    private ChatSessionViewEntity findOrInitSessionView(String sessionId, Long userId) {
        return chatSessionViewRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseGet(() -> initSessionView(sessionId, userId));
    }

    private ChatSessionViewEntity initSessionView(String sessionId, Long userId) {
        ChatSessionViewEntity view = new ChatSessionViewEntity();
        view.setSessionId(sessionId);
        view.setUserId(userId);
        view.setTopFlag(0);
        view.setMuteFlag(0);
        view.setLastReadSeq(0L);
        view.setDeletedView(0);
        view.setCreateTime(LocalDateTime.now());
        view.setUpdateTime(LocalDateTime.now());
        view.setDeleted(0);
        view.setVersion(0);
        return view;
    }

    private void validateSendPayload(String sessionId, Long senderId, String content) {
        if (senderId == null || senderId <= 0) {
            throw new BizException(400, ErrorMessageConstants.INVALID_SENDER);
        }
        if (sessionId == null || sessionId.isBlank()) {
            throw new BizException(400, ErrorMessageConstants.CHAT_SESSION_REQUIRED);
        }
        if (sessionId.length() > MAX_SESSION_ID_LENGTH) {
            throw new BizException(400, ErrorMessageConstants.CHAT_SESSION_ID_TOO_LONG);
        }
        if (content == null || content.isBlank()) {
            throw new BizException(400, ErrorMessageConstants.CHAT_CONTENT_REQUIRED);
        }
        if (content.length() > MAX_MESSAGE_CONTENT_LENGTH) {
            throw new BizException(400, ErrorMessageConstants.CHAT_CONTENT_TOO_LONG);
        }
    }

    private void ensureSenderCanSend(String sessionId, Long senderId) {
        ChatSessionViewEntity senderView = chatSessionViewRepository.findBySessionIdAndUserId(sessionId, senderId).orElse(null);
        if (senderView != null) {
            return;
        }
        ChatSessionJoinDTO joinDTO = new ChatSessionJoinDTO();
        joinDTO.setSessionId(sessionId);
        joinDTO.setUserId(senderId);
        joinSession(joinDTO);
    }

    private long resolveNextSeq(String sessionId, Long clientLastSeq) {
        long storedLastSeq = chatRepository.queryLastSeq(sessionId);
        long normalizedClientLastSeq = clientLastSeq == null ? 0L : Math.max(0L, clientLastSeq);
        long baseSeq = Math.max(storedLastSeq, normalizedClientLastSeq);
        return baseSeq + 1;
    }
}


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
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

@Service
public class ChatAppService {

    private static final int MAX_SESSION_ID_LENGTH = 64;
    private static final int MAX_MESSAGE_CONTENT_LENGTH = 10000;

    private final ChatRepository chatRepository;
    private final ChatSessionViewRepository chatSessionViewRepository;
    private final AtomicLong seqGenerator = new AtomicLong(1000L);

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
        chatMessageEntity.setSeq(seqGenerator.incrementAndGet());
        chatMessageEntity.setCreateTime(LocalDateTime.now());
        try {
            ChatMessageEntity saved = chatRepository.saveMessage(chatMessageEntity);
            updateSessionViewsAfterMessage(saved);
            return saved;
        } catch (DataAccessException dataAccessException) {
            throw new BizException(500, ErrorMessageConstants.CHAT_SEND_FAILED);
        }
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
                    view.getLastMessageTime()));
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
}


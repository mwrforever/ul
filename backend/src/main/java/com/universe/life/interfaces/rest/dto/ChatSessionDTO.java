package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record ChatSessionDTO(
        String sessionId,
        Long userId,
        Integer topFlag,
        Integer muteFlag,
        Long lastReadSeq,
        Integer unreadCount,
        String lastMessage,
        LocalDateTime lastMessageTime,
        String customName) {
}


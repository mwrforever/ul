package com.universe.life.domain.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import org.springframework.stereotype.Component;
@Component
public class ChatFileDomainService {
    private static final long CHAT_FILE_MAX_SIZE = 100L * 1024L * 1024L;
    private static final int CHAT_BATCH_SIGN_MAX = 50;
    private static final int CHAT_SESSION_ID_MAX_LENGTH = 64;
    private static final String CHAT_TEMP_PREFIX = "chat-temp/";
    private static final String CHAT_FORMAL_PREFIX = "chat/";
    private static final DateTimeFormatter DAY_PATH_FORMATTER = DateTimeFormatter.ofPattern("yyyy/MM/dd");

    public void validateFileSize(Long fileSize) {
        if (fileSize == null || fileSize <= 0) {
            throw new BizException(400, ErrorMessageConstants.CHAT_FILE_SIZE_REQUIRED);
        }
        if (fileSize > CHAT_FILE_MAX_SIZE) {
            throw new BizException(400, ErrorMessageConstants.CHAT_FILE_SIZE_EXCEEDED);
        }
    }

    public void validateBatchSignCount(int size) {
        if (size <= 0) {
            throw new BizException(400, ErrorMessageConstants.OBJECT_KEY_LIST_REQUIRED);
        }
        if (size > CHAT_BATCH_SIGN_MAX) {
            throw new BizException(400, ErrorMessageConstants.CHAT_BATCH_SIGN_LIMIT_EXCEEDED);
        }
    }

    public String normalizeSessionId(String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            throw new BizException(400, ErrorMessageConstants.CHAT_SESSION_REQUIRED);
        }
        String normalized = sessionId.trim();
        if (normalized.length() > CHAT_SESSION_ID_MAX_LENGTH) {
            throw new BizException(400, ErrorMessageConstants.CHAT_SESSION_ID_TOO_LONG);
        }
        return normalized;
    }

    public String normalizeObjectKey(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            throw new BizException(400, ErrorMessageConstants.OBJECT_KEY_REQUIRED);
        }
        String normalized = objectKey.trim();
        if (normalized.startsWith("/")) {
            normalized = normalized.substring(1);
        }
        if (normalized.contains("..")) {
            throw new BizException(400, ErrorMessageConstants.OBJECT_KEY_INVALID);
        }
        return normalized;
    }

    public void validateTempObjectKey(String objectKey) {
        if (!objectKey.startsWith(CHAT_TEMP_PREFIX)) {
            throw new BizException(400, ErrorMessageConstants.TEMP_OBJECT_KEY_INVALID);
        }
    }

    public String sanitizeOriginalName(String originalName) {
        if (originalName == null || originalName.isBlank()) {
            return "file";
        }
        String sanitized = originalName.trim()
                .replace("\\", "_")
                .replace("/", "_")
                .replaceAll("\\s+", "_")
                .replaceAll("[^A-Za-z0-9._-]", "_")
                .replaceAll("_+", "_");
        if (sanitized.isBlank()) {
            return "file";
        }
        int maxLength = 120;
        return sanitized.length() <= maxLength ? sanitized : sanitized.substring(0, maxLength);
    }

    public String resolveContentType(String contentType, String fallbackContentType) {
        if (contentType != null && !contentType.isBlank()) {
            return contentType;
        }
        if (fallbackContentType != null && !fallbackContentType.isBlank()) {
            return fallbackContentType;
        }
        return "application/octet-stream";
    }
    public String buildTempObjectKey(LocalDateTime now, String originalName) {
        return CHAT_TEMP_PREFIX + buildDayPath(now) + "/" + UUID.randomUUID() + "-" + sanitizeOriginalName(originalName);
    }
    public String buildFormalObjectKey(LocalDateTime now, String originalName) {
        return CHAT_FORMAL_PREFIX + buildDayPath(now) + "/" + UUID.randomUUID() + "-" + sanitizeOriginalName(originalName);
    }

    public String fileNameFromObjectKey(String objectKey) {
        int idx = objectKey.lastIndexOf('/');
        if (idx < 0 || idx >= objectKey.length() - 1) {
            return objectKey;
        }
        return objectKey.substring(idx + 1);
    }

    private String buildDayPath(LocalDateTime now) {
        return DAY_PATH_FORMATTER.format(now);
    }
}


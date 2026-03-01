package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record ChatFileUploadResultDTO(
        String objectKey,
        String fileUrl,
        String fileName,
        String originalFileName,
        long fileSize,
        String contentType,
        LocalDateTime uploadTime) {
}


package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record AvatarUploadResultDTO(
        String avatarUrl,
        String fileName,
        LocalDateTime uploadTime) {
}


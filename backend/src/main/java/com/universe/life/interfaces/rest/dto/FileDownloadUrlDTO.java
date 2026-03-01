package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record FileDownloadUrlDTO(
        String downloadUrl,
        LocalDateTime expireAt) {
}


package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record ChatFileSignedItemDTO(
        String objectKey,
        String signedUrl,
        LocalDateTime expireAt) {
}


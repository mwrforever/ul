package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record ChatUploadCredentialDTO(
        String tempBucket,
        String region,
        String tempObjectKey,
        String tmpSecretId,
        String tmpSecretKey,
        String sessionToken,
        long startTime,
        long expiredTime,
        LocalDateTime expireAt,
        long credentialCacheTtlSeconds) {
}


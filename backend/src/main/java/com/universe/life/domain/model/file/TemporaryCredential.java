package com.universe.life.domain.model.file;

public record TemporaryCredential(
        String tmpSecretId,
        String tmpSecretKey,
        String sessionToken,
        long startTime,
        long expiredTime) {
}


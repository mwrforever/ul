package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record FileUploadPolicyDTO(
        String uploadHost,
        String objectKey,
        String policyToken,
        LocalDateTime expireAt) {
}


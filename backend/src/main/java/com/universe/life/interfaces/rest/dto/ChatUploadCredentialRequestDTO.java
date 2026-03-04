package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatUploadCredentialRequestDTO {
    @NotBlank
    @Size(max = 64)
    private String sessionId;
    @NotBlank
    @Size(max = 256)
    private String fileName;
    @Size(max = 128)
    private String contentType;
    @Positive
    private Long fileSize;
}


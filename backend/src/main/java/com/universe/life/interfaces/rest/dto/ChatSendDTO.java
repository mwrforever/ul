package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ChatSendDTO {
    @NotBlank
    private String sessionId;
    @NotNull
    private Long senderId;
    @NotBlank
    private String content;
    private Long lastSeq;
}


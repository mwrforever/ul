package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AppChatSendDTO {
    @NotBlank
    @Size(max = 64)
    private String sessionId;
    @NotBlank
    @Size(max = 10000)
    private String content;
    private Long lastSeq;
}


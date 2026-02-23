package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AppChatSendDTO {
    @NotBlank
    @Size(max = 64)
    private String sessionId;
    @NotBlank
    @Size(max = 10000)
    private String content;

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}

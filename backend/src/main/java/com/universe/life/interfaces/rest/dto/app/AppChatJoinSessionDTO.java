package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;

public class AppChatJoinSessionDTO {
    @NotBlank
    private String sessionId;

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
}

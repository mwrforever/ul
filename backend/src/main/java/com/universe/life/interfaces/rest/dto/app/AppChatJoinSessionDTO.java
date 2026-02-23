package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AppChatJoinSessionDTO {
    @NotBlank
    private String sessionId;

}

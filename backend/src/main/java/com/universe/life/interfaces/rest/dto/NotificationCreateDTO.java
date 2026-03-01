package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotificationCreateDTO {
    private Long userId;
    private String targetType;
    private Long targetId;
    private String clientType;
    @NotBlank
    private String title;
    @NotBlank
    private String content;
    private Integer popupFlag;
    private LocalDateTime expireTime;

}


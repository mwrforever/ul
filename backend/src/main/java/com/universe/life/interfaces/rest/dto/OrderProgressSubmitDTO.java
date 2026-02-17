package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class OrderProgressSubmitDTO {
    @NotNull
    private Long workerUserId;
    @NotBlank
    private String content;

    public Long getWorkerUserId() { return workerUserId; }
    public void setWorkerUserId(Long workerUserId) { this.workerUserId = workerUserId; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}

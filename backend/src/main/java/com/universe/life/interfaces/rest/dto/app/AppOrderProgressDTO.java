package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;

public class AppOrderProgressDTO {
    @NotBlank
    private String content;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}

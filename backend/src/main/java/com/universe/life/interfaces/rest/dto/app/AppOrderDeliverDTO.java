package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;

public class AppOrderDeliverDTO {
    @NotBlank
    private String content;
    private String attachmentUrl;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }
}

package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;

public class FileUploadPolicyRequestDTO {
    @NotBlank
    private String fileName;

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
}

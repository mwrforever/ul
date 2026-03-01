package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class FileUploadPolicyRequestDTO {
    @NotBlank
    private String fileName;
}


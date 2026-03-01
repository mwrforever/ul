package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatFileCommitDTO {
    @NotBlank
    @Size(max = 1024)
    private String tempObjectKey;
    @Size(max = 256)
    private String originalFileName;
    @Size(max = 128)
    private String contentType;
}


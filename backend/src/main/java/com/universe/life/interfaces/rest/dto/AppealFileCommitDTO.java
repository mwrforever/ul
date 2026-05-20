package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AppealFileCommitDTO {
    @NotBlank
    @Size(max = 512)
    private String tempObjectKey;
    @NotBlank
    @Size(max = 256)
    private String originalFileName;
    @Size(max = 128)
    private String contentType;
}

package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatFileSignRequestDTO {
    @NotBlank
    @Size(max = 1024)
    private String objectKey;
}


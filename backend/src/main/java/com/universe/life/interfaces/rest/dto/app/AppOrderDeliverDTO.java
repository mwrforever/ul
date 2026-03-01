package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AppOrderDeliverDTO {
    @NotBlank
    private String content;
    private String attachmentUrl;
}


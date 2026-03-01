package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.Data;

@Data
public class ChatFileBatchSignRequestDTO {
    @NotEmpty
    private List<String> objectKeys;
}


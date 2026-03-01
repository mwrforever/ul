package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ChatReadDTO {
    @NotNull
    private Long userId;
    private Long lastReadSeq;

}


package com.universe.life.interfaces.rest.dto;

import java.util.List;

public record ChatFileBatchSignResultDTO(
        List<ChatFileSignedItemDTO> items) {
}


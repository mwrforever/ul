package com.universe.life.interfaces.rest.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record UserTradeHistoryItemDTO(
        Long paymentId,
        Long orderId,
        String paymentType,
        BigDecimal amount,
        String status,
        LocalDateTime createTime) {
}


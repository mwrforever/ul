package com.universe.life.interfaces.rest.dto;

import java.util.List;
import java.math.BigDecimal;

public record UserDetailDTO(
        Long userId,
        String username,
        String email,
        String phone,
        String avatarUrl,
        Integer creditScore,
        int completedOrderCount,
        int appealCount,
        String evaluationSummary,
        BigDecimal balanceAmount,
        boolean hasPayPassword,
        List<UserTradeHistoryItemDTO> tradeHistory) {
}


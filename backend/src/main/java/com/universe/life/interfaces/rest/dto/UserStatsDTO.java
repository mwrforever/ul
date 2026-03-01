package com.universe.life.interfaces.rest.dto;

import java.math.BigDecimal;

public record UserStatsDTO(
        Long userId,
        int publishedTaskCount,
        int participatedOrderCount,
        int completedOrderCount,
        int appealCount,
        int notificationCount,
        int unreadNotificationCount,
        BigDecimal successPaymentAmount) {
}


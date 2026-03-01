package com.universe.life.application.payment;

import java.math.BigDecimal;

public record PaymentChannelRequest(
        String paymentType,
        Long paymentId,
        Long userId,
        Long orderId,
        BigDecimal amount,
        Long amountFen,
        String outTradeNo,
        String description) {
}


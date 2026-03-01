package com.universe.life.interfaces.rest.dto;

public record PaymentCheckoutResultDTO(
        Long paymentId,
        String paymentStatus,
        String channelType,
        String channelOrderNo,
        String channelPayUrl,
        String channelRawResponse) {
}


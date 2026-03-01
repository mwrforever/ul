package com.universe.life.application.payment;

public record PaymentChannelResult(
        String channelType,
        String channelOrderNo,
        String channelPayUrl,
        String channelRawResponse) {
}


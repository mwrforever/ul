package com.universe.life.application.payment;

public interface PaymentChannelGateway {

    boolean supports(String paymentType);

    PaymentChannelResult createOrder(PaymentChannelRequest request);
}


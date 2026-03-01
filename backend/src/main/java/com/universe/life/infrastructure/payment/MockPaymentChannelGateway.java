package com.universe.life.infrastructure.payment;

import com.universe.life.application.payment.PaymentChannelGateway;
import com.universe.life.application.payment.PaymentChannelRequest;
import com.universe.life.application.payment.PaymentChannelResult;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(999)
public class MockPaymentChannelGateway implements PaymentChannelGateway {

    @Override
    public boolean supports(String paymentType) {
        return true;
    }

    @Override
    public PaymentChannelResult createOrder(PaymentChannelRequest request) {
        String normalizedType = request.paymentType() == null ? "UNKNOWN" : request.paymentType().toUpperCase();
        String orderNo = request.outTradeNo();
        String payUrl = "https://pay.universe.local/mock/" + normalizedType.toLowerCase() + "/" + orderNo;
        String raw = "{\"mode\":\"mock\",\"paymentType\":\"" + normalizedType + "\"}";
        return new PaymentChannelResult(normalizedType, orderNo, payUrl, raw);
    }
}


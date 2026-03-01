package com.universe.life.application.payment;

import com.universe.life.common.exception.BizException;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class PaymentChannelGatewayRouter {

    private final List<PaymentChannelGateway> paymentChannelGatewayList;

    public PaymentChannelGatewayRouter(List<PaymentChannelGateway> paymentChannelGatewayList) {
        this.paymentChannelGatewayList = paymentChannelGatewayList;
    }

    public PaymentChannelResult createOrder(PaymentChannelRequest request) {
        for (PaymentChannelGateway gateway : paymentChannelGatewayList) {
            if (gateway.supports(request.paymentType())) {
                return gateway.createOrder(request);
            }
        }
        throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_TYPE_NOT_SUPPORTED);
    }
}



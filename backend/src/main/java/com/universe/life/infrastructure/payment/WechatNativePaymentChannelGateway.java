package com.universe.life.infrastructure.payment;

import com.universe.life.application.payment.PaymentChannelGateway;
import com.universe.life.application.payment.PaymentChannelRequest;
import com.universe.life.application.payment.PaymentChannelResult;
import com.universe.life.common.exception.BizException;
import com.universe.life.infrastructure.config.payment.PaymentProperties;
import com.wechat.pay.java.core.Config;
import com.wechat.pay.java.core.RSAAutoCertificateConfig;
import com.wechat.pay.java.service.payments.nativepay.NativePayService;
import com.wechat.pay.java.service.payments.nativepay.model.Amount;
import com.wechat.pay.java.service.payments.nativepay.model.PrepayRequest;
import com.wechat.pay.java.service.payments.nativepay.model.PrepayResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(10)
public class WechatNativePaymentChannelGateway implements PaymentChannelGateway {

    private static final String WECHAT_TYPE = "WECHAT";

    private final PaymentProperties paymentProperties;

    private volatile NativePayService nativePayService;

    public WechatNativePaymentChannelGateway(PaymentProperties paymentProperties) {
        this.paymentProperties = paymentProperties;
    }

    @Override
    public boolean supports(String paymentType) {
        return WECHAT_TYPE.equalsIgnoreCase(paymentType);
    }

    @Override
    public PaymentChannelResult createOrder(PaymentChannelRequest request) {
        PaymentProperties.Wechat config = paymentProperties.getWechat();
        if (!config.isEnabled()) {
            String payUrl = "https://pay.wechat.com/mock/code/" + request.outTradeNo();
            return new PaymentChannelResult(WECHAT_TYPE, request.outTradeNo(), payUrl, "{\"mode\":\"wechat-mock\"}");
        }

        validateWechatConfig(config);

        try {
            PrepayRequest prepayRequest = new PrepayRequest();
            prepayRequest.setAppid(config.getAppId());
            prepayRequest.setMchid(config.getMchId());
            prepayRequest.setDescription(request.description());
            prepayRequest.setNotifyUrl(config.getNotifyUrl());
            prepayRequest.setOutTradeNo(request.outTradeNo());

            Amount amount = new Amount();
            amount.setTotal(request.amountFen().intValue());
            prepayRequest.setAmount(amount);

            PrepayResponse response = getNativePayService().prepay(prepayRequest);
            String codeUrl = response.getCodeUrl();
            if (codeUrl == null || codeUrl.isBlank()) {
                throw new BizException(502, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CREATE_ORDER_FAILED);
            }
            return new PaymentChannelResult(WECHAT_TYPE, request.outTradeNo(), codeUrl, String.valueOf(response));
        } catch (BizException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BizException(502, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CREATE_ORDER_FAILED);
        }
    }

    private NativePayService getNativePayService() {
        NativePayService localRef = nativePayService;
        if (localRef != null) {
            return localRef;
        }
        synchronized (this) {
            if (nativePayService == null) {
                PaymentProperties.Wechat wechat = paymentProperties.getWechat();
                Config sdkConfig = new RSAAutoCertificateConfig.Builder()
                        .merchantId(wechat.getMchId())
                        .privateKeyFromPath(wechat.getPrivateKeyPath())
                        .merchantSerialNumber(wechat.getMerchantSerialNumber())
                        .apiV3Key(wechat.getApiV3Key())
                        .build();
                nativePayService = new NativePayService.Builder().config(sdkConfig).build();
            }
            return nativePayService;
        }
    }

    private void validateWechatConfig(PaymentProperties.Wechat config) {
        requireNotBlank(config.getAppId(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);
        requireNotBlank(config.getMchId(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);
        requireNotBlank(config.getMerchantSerialNumber(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);
        requireNotBlank(config.getApiV3Key(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);
        requireNotBlank(config.getPrivateKeyPath(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);
        requireNotBlank(config.getNotifyUrl(), com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PAY_CONFIG_INVALID);

        Path privateKeyPath = Path.of(config.getPrivateKeyPath());
        if (!Files.exists(privateKeyPath)) {
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.WECHAT_PRIVATE_KEY_FILE_NOT_FOUND);
        }
    }

    private void requireNotBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new BizException(500, message);
        }
    }
}



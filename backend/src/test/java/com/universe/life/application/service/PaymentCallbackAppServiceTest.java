package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class PaymentCallbackAppServiceTest {

    @Autowired
    private UserAppService userAppService;
    @Autowired
    private TaskAppService taskAppService;
    @Autowired
    private TradeAppService tradeAppService;
    @Autowired
    private PaymentAppService paymentAppService;

    @Test
    void callbackShouldCompleteOrderWhenSuccess() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("pay_cb_pub");
        publisher.setPassword("Pass123456");
        publisher.setEmail("pay_cb_pub@example.com");
        publisher.setPhone("13800000401");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("pay_cb_worker");
        worker.setPassword("Pass123456");
        worker.setEmail("pay_cb_worker@example.com");
        worker.setPhone("13800000402");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("payment callback task");
        taskPublishDTO.setDescription("payment callback test");
        taskPublishDTO.setCategory("enterprise");
        taskPublishDTO.setRewardAmount(new BigDecimal("188.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(1);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);

        PayDTO depositPayDTO = new PayDTO();
        depositPayDTO.setUserId(publisherId);
        depositPayDTO.setOrderId(orderId);
        depositPayDTO.setPaymentType("ALIPAY");
        depositPayDTO.setAmount(new BigDecimal("94.00"));
        Long depositPaymentId = paymentAppService.createPayment(depositPayDTO);

        PaymentCallbackDTO depositCallback = new PaymentCallbackDTO();
        depositCallback.setPaymentId(depositPaymentId);
        depositCallback.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(depositCallback);

        tradeAppService.submitOrder(orderId);
        tradeAppService.confirmOrder(orderId);

        PayDTO payDTO = new PayDTO();
        payDTO.setUserId(publisherId);
        payDTO.setOrderId(orderId);
        payDTO.setPaymentType("WECHAT");
        payDTO.setAmount(new BigDecimal("188.00"));
        Long paymentId = paymentAppService.createPayment(payDTO);

        PaymentCallbackDTO paymentCallbackDTO = new PaymentCallbackDTO();
        paymentCallbackDTO.setPaymentId(paymentId);
        paymentCallbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(paymentCallbackDTO);

        var order = tradeAppService.queryOrderList(workerId).stream()
                .filter(item -> orderId.equals(item.getId()))
                .findFirst().orElseThrow();
        Assertions.assertEquals("COMPLETED", order.getStatus().name());
    }
}

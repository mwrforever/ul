package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrderStateMachineAppServiceTest {

    @Autowired
    private UserAppService userAppService;
    @Autowired
    private TaskAppService taskAppService;
    @Autowired
    private TradeAppService tradeAppService;
    @Autowired
    private PaymentAppService paymentAppService;

    @Test
    void rejectAndCancelBranchShouldWork() {
        Long orderId = createOrder();
        var rejected = tradeAppService.rejectOrder(orderId);
        Assertions.assertEquals("REJECTED", rejected.getStatus().name());

        Long orderId2 = createOrder();
        var approved = tradeAppService.approveOrder(orderId2);
        Assertions.assertEquals("WAIT_PAY", approved.getStatus().name());
        var canceled = tradeAppService.cancelOrder(orderId2);
        Assertions.assertEquals("CANCELED", canceled.getStatus().name());
    }

    @Test
    void disputeBackAndAbandonBranchShouldWork() {
        Long orderId = createOrder();
        tradeAppService.approveOrder(orderId);
        payDeposit(orderId);
        tradeAppService.submitOrder(orderId);
        var disputing = tradeAppService.enterDisputing(orderId);
        Assertions.assertEquals("DISPUTING", disputing.getStatus().name());
        var resolved = tradeAppService.resolveDisputeToReceive(orderId);
        Assertions.assertEquals("WAIT_RECEIVE", resolved.getStatus().name());

        Long orderId2 = createOrder();
        tradeAppService.approveOrder(orderId2);
        payDeposit(orderId2);
        tradeAppService.submitOrder(orderId2);
        var backed = tradeAppService.backToInProgress(orderId2);
        Assertions.assertEquals("IN_PROGRESS", backed.getStatus().name());
        var abandoned = tradeAppService.abandonOrder(orderId2);
        Assertions.assertEquals("ABANDONED", abandoned.getStatus().name());
    }

    private Long createOrder() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("publisher_state_" + System.nanoTime());
        publisher.setPassword("Pass123456");
        publisher.setEmail("publisher_state_" + System.nanoTime() + "@example.com");
        publisher.setPhone("13800000301");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("worker_state_" + System.nanoTime());
        worker.setPassword("Pass123456");
        worker.setEmail("worker_state_" + System.nanoTime() + "@example.com");
        worker.setPhone("13800000302");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("state test");
        taskPublishDTO.setDescription("state test description");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("120.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(3));
        taskPublishDTO.setMaxApplyCount(1);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        return tradeAppService.createOrderAfterApply(taskId, workerId);
    }

    private void payDeposit(Long orderId) {
        var order = tradeAppService.queryOrderDetail(orderId);
        PayDTO payDTO = new PayDTO();
        payDTO.setUserId(order.getPublisherUserId());
        payDTO.setOrderId(orderId);
        payDTO.setPaymentType("ALIPAY");
        payDTO.setAmount(order.getAmount().multiply(new BigDecimal("0.5")));
        Long paymentId = paymentAppService.createPayment(payDTO);
        PaymentCallbackDTO callbackDTO = new PaymentCallbackDTO();
        callbackDTO.setPaymentId(paymentId);
        callbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(callbackDTO);
    }
}

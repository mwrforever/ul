package com.universe.life.application.service;

import com.universe.life.domain.repository.OrderRepository;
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
class TradeTimeoutAppServiceTest {

    @Autowired
    private UserAppService userAppService;
    @Autowired
    private TaskAppService taskAppService;
    @Autowired
    private TradeAppService tradeAppService;
    @Autowired
    private PaymentAppService paymentAppService;
    @Autowired
    private OrderRepository orderRepository;

    @Test
    void timeoutProcessShouldChangeOrderStatuses() {
        Long waitApprovalOrderId = createOrder();
        var waitApprovalOrder = orderRepository.findById(waitApprovalOrderId).orElseThrow();
        waitApprovalOrder.setApplyTime(LocalDateTime.now().minusHours(25));
        waitApprovalOrder.setUpdateTime(LocalDateTime.now().minusHours(25));
        orderRepository.saveOrder(waitApprovalOrder);

        Long waitConfirmOrderId = createOrder();
        tradeAppService.approveOrder(waitConfirmOrderId);
        payDeposit(waitConfirmOrderId);
        tradeAppService.submitOrder(waitConfirmOrderId);
        var waitConfirmOrder = orderRepository.findById(waitConfirmOrderId).orElseThrow();
        waitConfirmOrder.setSubmitTime(LocalDateTime.now().minusHours(49));
        waitConfirmOrder.setUpdateTime(LocalDateTime.now().minusHours(49));
        orderRepository.saveOrder(waitConfirmOrder);

        int changed = tradeAppService.processTimeoutOrders();
        Assertions.assertTrue(changed >= 2);

        var updatedWaitApproval = orderRepository.findById(waitApprovalOrderId).orElseThrow();
        Assertions.assertEquals("CANCELED", updatedWaitApproval.getStatus().name());

        var updatedWaitConfirm = orderRepository.findById(waitConfirmOrderId).orElseThrow();
        Assertions.assertEquals("DISPUTING", updatedWaitConfirm.getStatus().name());
    }

    private Long createOrder() {
        long suffix = System.nanoTime();
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("timeout_pub_" + suffix);
        publisher.setPassword("Pass123456");
        publisher.setEmail("timeout_pub_" + suffix + "@example.com");
        publisher.setPhone("13800000501");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("timeout_worker_" + suffix);
        worker.setPassword("Pass123456");
        worker.setEmail("timeout_worker_" + suffix + "@example.com");
        worker.setPhone("13800000502");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("timeout task");
        taskPublishDTO.setDescription("timeout task desc");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("101.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(2));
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

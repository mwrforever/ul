package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.interfaces.rest.dto.OrderDeliverDTO;
import com.universe.life.interfaces.rest.dto.OrderProgressSubmitDTO;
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
class OrderExecutionAppServiceTest {

    @Autowired
    private UserAppService userAppService;
    @Autowired
    private TaskAppService taskAppService;
    @Autowired
    private TradeAppService tradeAppService;
    @Autowired
    private PaymentAppService paymentAppService;

    @Test
    void progressAndDeliveryShouldWork() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("publisher_exec");
        publisher.setPassword("Pass123456");
        publisher.setEmail("publisher_exec@example.com");
        publisher.setPhone("13800000201");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("worker_exec");
        worker.setPassword("Pass123456");
        worker.setEmail("worker_exec@example.com");
        worker.setPhone("13800000202");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("execution test task");
        taskPublishDTO.setDescription("execution test description");
        taskPublishDTO.setCategory("design");
        taskPublishDTO.setRewardAmount(new BigDecimal("300.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(2));
        taskPublishDTO.setMaxApplyCount(1);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);

        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);
        payDeposit(orderId);

        OrderProgressSubmitDTO progressSubmitDTO = new OrderProgressSubmitDTO();
        progressSubmitDTO.setWorkerUserId(workerId);
        progressSubmitDTO.setContent("50% complete");
        Long progressId = tradeAppService.submitProgress(orderId, progressSubmitDTO);
        Assertions.assertNotNull(progressId);

        OrderDeliverDTO orderDeliverDTO = new OrderDeliverDTO();
        orderDeliverDTO.setWorkerUserId(workerId);
        orderDeliverDTO.setContent("final file uploaded");
        orderDeliverDTO.setAttachmentUrl("https://example.com/final.zip");
        var delivered = tradeAppService.deliverOrder(orderId, orderDeliverDTO);
        Assertions.assertEquals("WAIT_CONFIRM", delivered.getStatus().name());

        var executionList = tradeAppService.queryOrderExecutionList(orderId);
        Assertions.assertEquals(2, executionList.size());
    }

    @Test
    void otherUserCannotSubmitProgress() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("publisher_exec_2");
        publisher.setPassword("Pass123456");
        publisher.setEmail("publisher_exec_2@example.com");
        publisher.setPhone("13800000211");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("worker_exec_2");
        worker.setPassword("Pass123456");
        worker.setEmail("worker_exec_2@example.com");
        worker.setPhone("13800000212");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("execution test task 2");
        taskPublishDTO.setDescription("execution test description 2");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("210.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(2));
        taskPublishDTO.setMaxApplyCount(1);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);

        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);
        payDeposit(orderId);

        OrderProgressSubmitDTO progressSubmitDTO = new OrderProgressSubmitDTO();
        progressSubmitDTO.setWorkerUserId(999999L);
        progressSubmitDTO.setContent("illegal progress");
        BizException exception = Assertions.assertThrows(
                BizException.class, () -> tradeAppService.submitProgress(orderId, progressSubmitDTO));
        Assertions.assertEquals(403, exception.getCode());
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

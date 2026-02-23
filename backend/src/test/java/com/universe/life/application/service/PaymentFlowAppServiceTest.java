package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import com.universe.life.common.exception.BizException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class PaymentFlowAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private TaskAppService taskAppService;

    @Autowired
    private TradeAppService tradeAppService;

    @Autowired
    private PaymentAppService paymentAppService;

    @Test
    void balancePaymentShouldDeductAndMoveOrderToInProgress() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("flow_balance_pub_01");
        publisher.setPassword("Pass123456");
        publisher.setEmail("flow_balance_pub_01@example.com");
        publisher.setPhone("13800001301");
        Long publisherId = userAppService.registerUser(publisher);
        userAppService.setPayPassword(publisherId, "123456");
        userAppService.creditBalance(publisherId, new BigDecimal("500.00"));

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("flow_balance_worker_01");
        worker.setPassword("Pass123456");
        worker.setEmail("flow_balance_worker_01@example.com");
        worker.setPhone("13800001302");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("balance pay task");
        taskPublishDTO.setDescription("balance pay test");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("200.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(2);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);

        PayDTO depositPay = new PayDTO();
        depositPay.setUserId(publisherId);
        depositPay.setOrderId(orderId);
        depositPay.setPaymentType("BALANCE");
        depositPay.setAmount(new BigDecimal("100.00"));
        depositPay.setPayPassword("123456");
        paymentAppService.createPayment(depositPay);

        var updatedOrder = tradeAppService.queryOrderList(workerId).stream()
                .filter(item -> orderId.equals(item.getId()))
                .findFirst().orElseThrow();
        Assertions.assertEquals("IN_PROGRESS", updatedOrder.getStatus().name());
        Assertions.assertEquals("IN_PROGRESS", taskAppService.queryTaskDetail(taskId).getStatus().name());
        Assertions.assertEquals(0, userAppService.queryUserDetail(publisherId, 5)
                .balanceAmount()
                .compareTo(new BigDecimal("400.00")));
    }

    @Test
    void balancePaymentShouldFailWhenBalanceNotEnough() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("flow_balance_pub_02");
        publisher.setPassword("Pass123456");
        publisher.setEmail("flow_balance_pub_02@example.com");
        publisher.setPhone("13800001303");
        Long publisherId = userAppService.registerUser(publisher);
        userAppService.setPayPassword(publisherId, "123456");
        userAppService.creditBalance(publisherId, new BigDecimal("20.00"));

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("flow_balance_worker_02");
        worker.setPassword("Pass123456");
        worker.setEmail("flow_balance_worker_02@example.com");
        worker.setPhone("13800001304");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("balance pay fail task");
        taskPublishDTO.setDescription("balance pay fail test");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("200.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(2);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);

        PayDTO depositPay = new PayDTO();
        depositPay.setUserId(publisherId);
        depositPay.setOrderId(orderId);
        depositPay.setPaymentType("BALANCE");
        depositPay.setAmount(new BigDecimal("100.00"));
        depositPay.setPayPassword("123456");

        Assertions.assertThrows(BizException.class, () -> paymentAppService.createPayment(depositPay));
    }

    @Test
    void queryAndExportFundFlowShouldSuccess() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("flow_pub_01");
        publisher.setPassword("Pass123456");
        publisher.setEmail("flow_pub_01@example.com");
        publisher.setPhone("13800000301");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("flow_worker_01");
        worker.setPassword("Pass123456");
        worker.setEmail("flow_worker_01@example.com");
        worker.setPhone("13800000302");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("fund flow task");
        taskPublishDTO.setDescription("fund flow test");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("120.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(2);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);
        tradeAppService.approveOrder(orderId);

        PayDTO depositPay = new PayDTO();
        depositPay.setUserId(publisherId);
        depositPay.setOrderId(orderId);
        depositPay.setPaymentType("ALIPAY");
        depositPay.setAmount(new BigDecimal("60.00"));
        Long depositPaymentId = paymentAppService.createPayment(depositPay);
        PaymentCallbackDTO depositCallback = new PaymentCallbackDTO();
        depositCallback.setPaymentId(depositPaymentId);
        depositCallback.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(depositCallback);

        tradeAppService.submitOrder(orderId);
        tradeAppService.confirmOrder(orderId);

        PayDTO payDTO = new PayDTO();
        payDTO.setUserId(publisherId);
        payDTO.setOrderId(orderId);
        payDTO.setPaymentType("ALIPAY");
        payDTO.setAmount(new BigDecimal("120.00"));
        Long paymentId = paymentAppService.createPayment(payDTO);

        PaymentCallbackDTO paymentCallbackDTO = new PaymentCallbackDTO();
        paymentCallbackDTO.setPaymentId(paymentId);
        paymentCallbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(paymentCallbackDTO);

        var flowList = paymentAppService.queryFundFlowList(
                publisherId, "DEPOSIT_OR_BALANCE", "SUCCESS", LocalDate.now().minusDays(1), LocalDate.now().plusDays(1));
        Assertions.assertFalse(flowList.isEmpty());

        String csv = paymentAppService.exportFundFlowCsv(
                publisherId, "DEPOSIT_OR_BALANCE", "SUCCESS", LocalDate.now().minusDays(1), LocalDate.now().plusDays(1));
        Assertions.assertTrue(csv.contains("id,userId,orderId,paymentType,bizType,amount,status,createTime"));
        Assertions.assertTrue(csv.contains("ALIPAY"));
    }
}

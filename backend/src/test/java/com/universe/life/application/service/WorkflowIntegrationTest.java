package com.universe.life.application.service;

import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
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
class WorkflowIntegrationTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private TaskAppService taskAppService;

    @Autowired
    private TradeAppService tradeAppService;

    @Autowired
    private PaymentAppService paymentAppService;

    @Autowired
    private ChatAppService chatAppService;

    @Test
    void p0WorkflowShouldRunThrough() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("publisher_main");
        publisher.setPassword("Pass123456");
        publisher.setEmail("publisher_main@example.com");
        publisher.setPhone("13800000101");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("worker_main");
        worker.setPassword("Pass123456");
        worker.setEmail("worker_main@example.com");
        worker.setPhone("13800000102");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("测试任务");
        taskPublishDTO.setDescription("测试任务描述");
        taskPublishDTO.setCategory("校园");
        taskPublishDTO.setRewardAmount(new BigDecimal("200.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(2));
        taskPublishDTO.setMaxApplyCount(3);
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
        depositPayDTO.setAmount(new BigDecimal("100.00"));
        Long depositPayId = paymentAppService.createPayment(depositPayDTO);
        PaymentCallbackDTO depositCallbackDTO = new PaymentCallbackDTO();
        depositCallbackDTO.setPaymentId(depositPayId);
        depositCallbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(depositCallbackDTO);

        tradeAppService.submitOrder(orderId);
        tradeAppService.confirmOrder(orderId);

        PayDTO payDTO = new PayDTO();
        payDTO.setUserId(publisherId);
        payDTO.setOrderId(orderId);
        payDTO.setPaymentType("ALIPAY");
        payDTO.setAmount(new BigDecimal("200.00"));
        Long payId = paymentAppService.createPayment(payDTO);
        Assertions.assertNotNull(payId);
        PaymentCallbackDTO paymentCallbackDTO = new PaymentCallbackDTO();
        paymentCallbackDTO.setPaymentId(payId);
        paymentCallbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(paymentCallbackDTO);

        var order = tradeAppService.queryOrderList(workerId).stream()
                .filter(item -> orderId.equals(item.getId()))
                .findFirst()
                .orElseThrow();
        Assertions.assertEquals(OrderStatus.COMPLETED, order.getStatus());

        ChatSendDTO chatSendDTO = new ChatSendDTO();
        chatSendDTO.setSessionId("session_test_main");
        chatSendDTO.setSenderId(workerId);
        chatSendDTO.setContent("hello");
        ChatSessionJoinDTO chatSessionJoinDTO = new ChatSessionJoinDTO();
        chatSessionJoinDTO.setSessionId("session_test_main");
        chatSessionJoinDTO.setUserId(workerId);
        chatAppService.joinSession(chatSessionJoinDTO);
        var savedMsg = chatAppService.sendMessage(chatSendDTO);
        Assertions.assertNotNull(savedMsg.getId());
        Assertions.assertFalse(chatAppService.queryMessageList("session_test_main", 1, 20).isEmpty());
    }
}

package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class StatsAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private TaskAppService taskAppService;

    @Autowired
    private TradeAppService tradeAppService;

    @Autowired
    private PaymentAppService paymentAppService;

    @Autowired
    private AppealAppService appealAppService;

    @Autowired
    private NotificationAppService notificationAppService;

    @Autowired
    private StatsAppService statsAppService;

    @Test
    void queryUserStatsShouldSuccess() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("stats_pub_01");
        publisher.setPassword("Pass123456");
        publisher.setEmail("stats_pub_01@example.com");
        publisher.setPhone("13800000601");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("stats_worker_01");
        worker.setPassword("Pass123456");
        worker.setEmail("stats_worker_01@example.com");
        worker.setPhone("13800000602");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("stats task");
        taskPublishDTO.setDescription("stats task description");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("66.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(2);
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
        depositPayDTO.setAmount(new BigDecimal("33.00"));
        Long depositPaymentId = paymentAppService.createPayment(depositPayDTO);
        PaymentCallbackDTO depositCallbackDTO = new PaymentCallbackDTO();
        depositCallbackDTO.setPaymentId(depositPaymentId);
        depositCallbackDTO.setPaymentStatus("SUCCESS");
        paymentAppService.handlePaymentCallback(depositCallbackDTO);

        tradeAppService.submitOrder(orderId);
        tradeAppService.confirmOrder(orderId);

        PayDTO payDTO = new PayDTO();
        payDTO.setUserId(publisherId);
        payDTO.setOrderId(orderId);
        payDTO.setPaymentType("ALIPAY");
        payDTO.setAmount(new BigDecimal("66.00"));
        paymentAppService.createPayment(payDTO);

        AppealSubmitDTO appealSubmitDTO = new AppealSubmitDTO();
        appealSubmitDTO.setOrderId(orderId);
        appealSubmitDTO.setUserId(workerId);
        appealSubmitDTO.setAppealType("DELIVERY_DISPUTE");
        appealSubmitDTO.setReason("stats appeal");
        appealSubmitDTO.setEvidenceUrls(List.of("https://example.com/evidence.png"));
        appealAppService.submitAppeal(appealSubmitDTO);

        NotificationCreateDTO notificationCreateDTO = new NotificationCreateDTO();
        notificationCreateDTO.setUserId(workerId);
        notificationCreateDTO.setTitle("notice");
        notificationCreateDTO.setContent("content");
        notificationAppService.createNotification(notificationCreateDTO);

        var stats = statsAppService.queryUserStats(workerId);
        Assertions.assertEquals(workerId, stats.userId());
        Assertions.assertEquals(0, stats.publishedTaskCount());
        Assertions.assertTrue(stats.participatedOrderCount() >= 1);
        Assertions.assertTrue(stats.appealCount() >= 1);
        Assertions.assertTrue(stats.notificationCount() >= 1);
        Assertions.assertTrue(stats.unreadNotificationCount() >= 1);
    }
}

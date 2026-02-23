package com.universe.life.application.service;

import com.universe.life.domain.enums.AppealStatus;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.interfaces.rest.dto.AppealMediationDTO;
import com.universe.life.interfaces.rest.dto.AppealProcessDTO;
import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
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
class AppealAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private TaskAppService taskAppService;

    @Autowired
    private TradeAppService tradeAppService;

    @Autowired
    private AppealAppService appealAppService;

    @Test
    void submitAndProcessAppealShouldSuccess() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("appeal_pub_01");
        publisher.setPassword("Pass123456");
        publisher.setEmail("appeal_pub_01@example.com");
        publisher.setPhone("13800000201");
        Long publisherId = userAppService.registerUser(publisher);

        UserRegisterDTO worker = new UserRegisterDTO();
        worker.setUsername("appeal_worker_01");
        worker.setPassword("Pass123456");
        worker.setEmail("appeal_worker_01@example.com");
        worker.setPhone("13800000202");
        Long workerId = userAppService.registerUser(worker);

        TaskPublishDTO taskPublishDTO = new TaskPublishDTO();
        taskPublishDTO.setPublisherUserId(publisherId);
        taskPublishDTO.setTitle("appeal test task");
        taskPublishDTO.setDescription("appeal workflow test");
        taskPublishDTO.setCategory("campus");
        taskPublishDTO.setRewardAmount(new BigDecimal("88.00"));
        taskPublishDTO.setDeadline(LocalDateTime.now().plusDays(1));
        taskPublishDTO.setMaxApplyCount(2);
        Long taskId = taskAppService.publishTask(taskPublishDTO);
        taskAppService.approveTask(taskId);
        taskAppService.markTaskRecruiting(taskId);
        taskAppService.applyTask(taskId, workerId);
        Long orderId = tradeAppService.createOrderAfterApply(taskId, workerId);

        AppealSubmitDTO appealSubmitDTO = new AppealSubmitDTO();
        appealSubmitDTO.setOrderId(orderId);
        appealSubmitDTO.setUserId(workerId);
        appealSubmitDTO.setAppealType("DELIVERY_DISPUTE");
        appealSubmitDTO.setReason("result not accepted");
        appealSubmitDTO.setEvidenceUrls(List.of("https://example.com/a.png"));
        Long appealId = appealAppService.submitAppeal(appealSubmitDTO);
        Assertions.assertNotNull(appealId);

        var appealList = appealAppService.queryAppealList(workerId, null);
        Assertions.assertTrue(appealList.stream().anyMatch(item -> appealId.equals(item.getId())));

        AppealProcessDTO appealProcessDTO = new AppealProcessDTO();
        appealProcessDTO.setProcessResult("SUPPORT");
        appealProcessDTO.setProcessNote("platform accepted appeal");
        appealProcessDTO.setStaffUserId(9001L);
        var processed = appealAppService.processAppeal(appealId, appealProcessDTO);
        Assertions.assertEquals(AppealStatus.PROCESSING, processed.getStatus());
        Assertions.assertEquals(OrderStatus.DISPUTING, tradeAppService.queryOrderDetail(orderId).getStatus());

        AppealMediationDTO mediationDTO = new AppealMediationDTO();
        mediationDTO.setStaffUserId(9001L);
        mediationDTO.setActualPaidAmount(new BigDecimal("60.00"));
        mediationDTO.setProcessNote("final mediation");
        var finalAppeal = appealAppService.mediateAppeal(appealId, mediationDTO);
        Assertions.assertEquals(AppealStatus.COMPLETED, finalAppeal.getStatus());
        Assertions.assertEquals("MEDIATED", finalAppeal.getProcessResult());
    }
}

package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class TaskSearchAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private TaskAppService taskAppService;

    @Test
    void searchAndRecommendShouldSuccess() {
        UserRegisterDTO publisher = new UserRegisterDTO();
        publisher.setUsername("task_search_pub_01");
        publisher.setPassword("Pass123456");
        publisher.setEmail("task_search_pub_01@example.com");
        publisher.setPhone("13800000501");
        Long publisherId = userAppService.registerUser(publisher);

        TaskPublishDTO task1 = new TaskPublishDTO();
        task1.setPublisherUserId(publisherId);
        task1.setTitle("design logo");
        task1.setDescription("creative design work");
        task1.setCategory("design");
        task1.setRewardAmount(new BigDecimal("300.00"));
        task1.setDeadline(LocalDateTime.now().plusDays(2));
        task1.setMaxApplyCount(3);
        Long taskId1 = taskAppService.publishTask(task1);
        taskAppService.approveTask(taskId1);
        taskAppService.markTaskRecruiting(taskId1);

        TaskPublishDTO task2 = new TaskPublishDTO();
        task2.setPublisherUserId(publisherId);
        task2.setTitle("campus helper");
        task2.setDescription("campus running errand");
        task2.setCategory("campus");
        task2.setRewardAmount(new BigDecimal("120.00"));
        task2.setDeadline(LocalDateTime.now().plusDays(1));
        task2.setMaxApplyCount(2);
        Long taskId2 = taskAppService.publishTask(task2);
        taskAppService.approveTask(taskId2);
        taskAppService.markTaskRecruiting(taskId2);

        var searchList = taskAppService.searchTaskList("design", "logo", "reward_desc");
        Assertions.assertFalse(searchList.isEmpty());
        Assertions.assertEquals("design", searchList.get(0).getCategory());

        var recommendList = taskAppService.recommendTaskList(null, 5);
        Assertions.assertFalse(recommendList.isEmpty());
        Assertions.assertTrue(recommendList.size() <= 5);
    }
}

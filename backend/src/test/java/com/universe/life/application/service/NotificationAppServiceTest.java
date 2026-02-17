package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class NotificationAppServiceTest {

    @Autowired
    private NotificationAppService notificationAppService;

    @Test
    void createQueryAndReadNotificationShouldSuccess() {
        NotificationCreateDTO dto = new NotificationCreateDTO();
        dto.setUserId(90001L);
        dto.setTitle("task approved");
        dto.setContent("your task has been approved");
        Long id = notificationAppService.createNotification(dto);
        Assertions.assertNotNull(id);

        var list = notificationAppService.queryNotificationList(90001L);
        Assertions.assertFalse(list.isEmpty());
        var target = list.stream().filter(item -> id.equals(item.getId())).findFirst().orElseThrow();
        Assertions.assertEquals(0, target.getReadFlag());

        var readOne = notificationAppService.markRead(id);
        Assertions.assertEquals(1, readOne.getReadFlag());

        NotificationCreateDTO dto2 = new NotificationCreateDTO();
        dto2.setUserId(90001L);
        dto2.setTitle("payment success");
        dto2.setContent("order completed");
        notificationAppService.createNotification(dto2);
        int changed = notificationAppService.markReadAll(90001L);
        Assertions.assertTrue(changed >= 1);
    }
}

package com.universe.life.interfaces.rest;

import com.universe.life.application.service.NotificationAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationAppService notificationAppService;

    public NotificationController(NotificationAppService notificationAppService) {
        this.notificationAppService = notificationAppService;
    }

    @PostMapping
    public ApiResponseDTO<Long> createNotification(@Valid @RequestBody NotificationCreateDTO notificationCreateDTO) {
        return ApiResponseDTO.success(notificationAppService.createNotification(notificationCreateDTO));
    }

    @GetMapping
    public ApiResponseDTO<List<NotificationEntity>> queryNotificationList(@RequestParam Long userId) {
        return ApiResponseDTO.success(notificationAppService.queryNotificationList(userId));
    }

    @PostMapping("/{notificationId}/read")
    public ApiResponseDTO<NotificationEntity> markRead(@PathVariable Long notificationId) {
        return ApiResponseDTO.success(notificationAppService.markRead(notificationId));
    }

    @PostMapping("/read-all")
    public ApiResponseDTO<Integer> markReadAll(@RequestParam Long userId) {
        return ApiResponseDTO.success(notificationAppService.markReadAll(userId));
    }
}


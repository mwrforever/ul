package com.universe.life.interfaces.rest;

import com.universe.life.application.service.NotificationAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/notifications")
public class AppNotificationController {

    private final NotificationAppService notificationAppService;
    private final SecurityUserContext securityUserContext;

    public AppNotificationController(NotificationAppService notificationAppService, SecurityUserContext securityUserContext) {
        this.notificationAppService = notificationAppService;
        this.securityUserContext = securityUserContext;
    }

    @GetMapping
    public ApiResponseDTO<List<NotificationEntity>> listCurrentUserNotifications() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(notificationAppService.queryNotificationList(currentUserId));
    }

    @GetMapping("/popup")
    public ApiResponseDTO<List<NotificationEntity>> popupAnnouncements() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(notificationAppService.queryPopupAnnouncements(currentUserId, "USER"));
    }

    @PostMapping("/{notificationId}/read")
    public ApiResponseDTO<NotificationEntity> markRead(@PathVariable Long notificationId) {
        return ApiResponseDTO.success(notificationAppService.markRead(notificationId));
    }

    @PostMapping("/{notificationId}/dismiss")
    public ApiResponseDTO<NotificationEntity> dismiss(@PathVariable Long notificationId) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(notificationAppService.dismissForCurrentUser(notificationId, currentUserId));
    }
}



package com.universe.life.interfaces.rest;

import com.universe.life.application.service.NotificationAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/notifications")
public class AdminNotificationController {

    private final NotificationAppService notificationAppService;
    private final SecurityUserContext securityUserContext;

    public AdminNotificationController(NotificationAppService notificationAppService, SecurityUserContext securityUserContext) {
        this.notificationAppService = notificationAppService;
        this.securityUserContext = securityUserContext;
    }

    @PostMapping
    @PreAuthorize("@pms.hasPermission('NOTIFICATION_MANAGE')")
    public ApiResponseDTO<Long> create(@Valid @RequestBody NotificationCreateDTO notificationCreateDTO) {
        return ApiResponseDTO.success(notificationAppService.createNotification(notificationCreateDTO));
    }

    @GetMapping
    @PreAuthorize("@pms.hasPermission('NOTIFICATION_MANAGE')")
    public ApiResponseDTO<List<NotificationEntity>> list(@RequestParam Long userId) {
        return ApiResponseDTO.success(notificationAppService.queryNotificationList(userId));
    }

    @GetMapping("/popup")
    @PreAuthorize("@pms.hasPermission('NOTIFICATION_MANAGE')")
    public ApiResponseDTO<List<NotificationEntity>> popup() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(notificationAppService.queryPopupAnnouncements(currentUserId, "ADMIN"));
    }

    @PostMapping("/{notificationId}/read")
    @PreAuthorize("@pms.hasPermission('NOTIFICATION_MANAGE')")
    public ApiResponseDTO<NotificationEntity> markRead(@PathVariable Long notificationId) {
        return ApiResponseDTO.success(notificationAppService.markRead(notificationId));
    }

    @PostMapping("/{notificationId}/dismiss")
    @PreAuthorize("@pms.hasPermission('NOTIFICATION_MANAGE')")
    public ApiResponseDTO<NotificationEntity> dismiss(@PathVariable Long notificationId) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(notificationAppService.dismissForCurrentUser(notificationId, currentUserId));
    }
}


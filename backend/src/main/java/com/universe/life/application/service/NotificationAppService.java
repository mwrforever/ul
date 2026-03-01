package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.entity.DepartmentUserRelEntity;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.DepartmentUserRelRepository;
import com.universe.life.domain.repository.NotificationRepository;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class NotificationAppService {

    private static final String TARGET_USER = "USER";
    private static final String TARGET_STAFF = "STAFF";
    private static final String TARGET_DEPARTMENT_STAFF = "DEPARTMENT_STAFF";
    private static final String TARGET_USER_ANNOUNCEMENT = "USER_ANNOUNCEMENT";
    private static final String TARGET_ADMIN_ANNOUNCEMENT = "ADMIN_ANNOUNCEMENT";
    private static final String CLIENT_USER = "USER";
    private static final String CLIENT_ADMIN = "ADMIN";

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final DepartmentUserRelRepository departmentUserRelRepository;
    private final RbacAppService rbacAppService;

    public NotificationAppService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            DepartmentUserRelRepository departmentUserRelRepository,
            RbacAppService rbacAppService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.departmentUserRelRepository = departmentUserRelRepository;
        this.rbacAppService = rbacAppService;
    }

    public Long createNotification(NotificationCreateDTO notificationCreateDTO) {
        Set<Long> recipientUserIds = resolveRecipientUserIds(notificationCreateDTO);
        if (recipientUserIds.isEmpty()) {
            throw new BizException(400, ErrorMessageConstants.NOTIFICATION_RECIPIENT_REQUIRED);
        }

        NotificationEntity firstSaved = null;
        LocalDateTime now = LocalDateTime.now();
        String targetType = normalizeTargetType(notificationCreateDTO.getTargetType());
        String clientType = normalizeClientType(notificationCreateDTO.getClientType());
        Integer popupFlag = normalizePopupFlag(notificationCreateDTO.getPopupFlag(), targetType, clientType);

        for (Long recipientUserId : recipientUserIds) {
            NotificationEntity notificationEntity = new NotificationEntity();
            notificationEntity.setUserId(recipientUserId);
            notificationEntity.setTargetType(targetType);
            notificationEntity.setTargetId(notificationCreateDTO.getTargetId());
            notificationEntity.setClientType(clientType);
            notificationEntity.setTitle(notificationCreateDTO.getTitle());
            notificationEntity.setContent(notificationCreateDTO.getContent());
            notificationEntity.setPopupFlag(popupFlag);
            notificationEntity.setExpireTime(notificationCreateDTO.getExpireTime());
            notificationEntity.setReadFlag(0);
            notificationEntity.setDismissedFlag(0);
            notificationEntity.setCreateTime(now);
            notificationEntity.setUpdateTime(now);
            notificationEntity.setDeleted(0);
            notificationEntity.setVersion(0);
            NotificationEntity saved = notificationRepository.saveNotification(notificationEntity);
            if (firstSaved == null) {
                firstSaved = saved;
            }
        }
        return firstSaved == null ? 0L : firstSaved.getId();
    }

    public List<NotificationEntity> queryNotificationList(Long userId) {
        return notificationRepository.queryByUserId(userId);
    }

    public NotificationEntity markRead(Long notificationId) {
        NotificationEntity notificationEntity = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.NOTIFICATION_NOT_FOUND));
        if (notificationEntity.getReadFlag() != null && notificationEntity.getReadFlag() == 1) {
            return notificationEntity;
        }
        notificationEntity.setReadFlag(1);
        notificationEntity.setReadTime(LocalDateTime.now());
        notificationEntity.setUpdateTime(LocalDateTime.now());
        return notificationRepository.saveNotification(notificationEntity);
    }

    public NotificationEntity dismissForCurrentUser(Long notificationId, Long userId) {
        NotificationEntity notificationEntity = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.NOTIFICATION_NOT_FOUND));
        if (!userId.equals(notificationEntity.getUserId())) {
            throw new BizException(403, ErrorMessageConstants.NOTIFICATION_PERMISSION_DENIED);
        }
        notificationEntity.setDismissedFlag(1);
        notificationEntity.setDismissedTime(LocalDateTime.now());
        notificationEntity.setUpdateTime(LocalDateTime.now());
        return notificationRepository.saveNotification(notificationEntity);
    }

    public List<NotificationEntity> queryPopupAnnouncements(Long userId, String clientType) {
        LocalDateTime now = LocalDateTime.now();
        List<NotificationEntity> list = notificationRepository.queryByUserId(userId);
        List<NotificationEntity> result = new ArrayList<>();
        String normalizedClientType = normalizeClientType(clientType);

        for (NotificationEntity item : list) {
            if (item.getPopupFlag() == null || item.getPopupFlag() != 1) {
                continue;
            }
            if (item.getDismissedFlag() != null && item.getDismissedFlag() == 1) {
                continue;
            }
            if (item.getExpireTime() != null && item.getExpireTime().isBefore(now)) {
                continue;
            }
            if (!normalizedClientType.equals(normalizeClientType(item.getClientType()))) {
                continue;
            }
            result.add(item);
        }
        return result;
    }

    public int markReadAll(Long userId) {
        List<NotificationEntity> list = notificationRepository.queryByUserId(userId);
        int count = 0;
        List<NotificationEntity> toUpdate = new ArrayList<>(list.size());
        for (NotificationEntity item : list) {
            if (item.getReadFlag() != null && item.getReadFlag() == 1) {
                continue;
            }
            item.setReadFlag(1);
            item.setReadTime(LocalDateTime.now());
            item.setUpdateTime(LocalDateTime.now());
            toUpdate.add(item);
        }
        for (NotificationEntity item : toUpdate) {
            notificationRepository.saveNotification(item);
            count++;
        }
        return count;
    }

    private Set<Long> resolveRecipientUserIds(NotificationCreateDTO dto) {
        String targetType = normalizeTargetType(dto.getTargetType());
        Set<Long> userIds = new LinkedHashSet<>();
        switch (targetType) {
            case TARGET_USER -> {
                Long userId = dto.getTargetId() != null ? dto.getTargetId() : dto.getUserId();
                if (userId == null || userId <= 0) {
                    throw new BizException(400, ErrorMessageConstants.NOTIFICATION_TARGET_USER_ID_REQUIRED);
                }
                userIds.add(userId);
            }
            case TARGET_STAFF -> {
                Long staffUserId = dto.getTargetId() != null ? dto.getTargetId() : dto.getUserId();
                if (staffUserId == null || staffUserId <= 0) {
                    throw new BizException(400, ErrorMessageConstants.NOTIFICATION_TARGET_STAFF_ID_REQUIRED);
                }
                userIds.add(staffUserId);
            }
            case TARGET_DEPARTMENT_STAFF -> {
                Long departmentId = dto.getTargetId();
                if (departmentId == null || departmentId <= 0) {
                    throw new BizException(400, ErrorMessageConstants.NOTIFICATION_TARGET_DEPARTMENT_ID_REQUIRED);
                }
                List<DepartmentUserRelEntity> relList = departmentUserRelRepository.queryByDepartmentId(departmentId);
                for (DepartmentUserRelEntity rel : relList) {
                    if (rel.getUserId() != null && rel.getUserId() > 0 && isEmployee(rel.getUserId())) {
                        userIds.add(rel.getUserId());
                    }
                }
            }
            case TARGET_USER_ANNOUNCEMENT -> {
                List<UserEntity> allUsers = listAllUsers();
                for (UserEntity user : allUsers) {
                    if (user.getId() != null && isEndUser(user.getId())) {
                        userIds.add(user.getId());
                    }
                }
            }
            case TARGET_ADMIN_ANNOUNCEMENT -> {
                List<UserEntity> allUsers = listAllUsers();
                for (UserEntity user : allUsers) {
                    if (user.getId() != null && isEmployee(user.getId())) {
                        userIds.add(user.getId());
                    }
                }
            }
            default -> throw new BizException(400, ErrorMessageConstants.NOTIFICATION_TARGET_TYPE_UNSUPPORTED);
        }
        return userIds;
    }

    private List<UserEntity> listAllUsers() {
        long pageNo = 1;
        long pageSize = 200;
        List<UserEntity> users = new ArrayList<>();
        while (true) {
            var page = userRepository.pageUsers(pageNo, pageSize, null);
            users.addAll(page.records());
            if (page.records().size() < pageSize) {
                break;
            }
            pageNo++;
        }
        return users;
    }

    private boolean isEmployee(Long userId) {
        List<String> roleCodes = rbacAppService.queryRoleCodes(userId);
        return roleCodes.contains("SUPER_ADMIN") || roleCodes.contains("OPS") || roleCodes.contains("AUDITOR");
    }

    private boolean isEndUser(Long userId) {
        List<String> roleCodes = rbacAppService.queryRoleCodes(userId);
        return roleCodes.contains("USER") && !isEmployee(userId);
    }

    private String normalizeTargetType(String targetType) {
        if (targetType == null || targetType.isBlank()) {
            return TARGET_USER;
        }
        return targetType.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeClientType(String clientType) {
        if (clientType == null || clientType.isBlank()) {
            return CLIENT_USER;
        }
        String value = clientType.trim().toUpperCase(Locale.ROOT);
        if (CLIENT_ADMIN.equals(value)) {
            return CLIENT_ADMIN;
        }
        return CLIENT_USER;
    }

    private Integer normalizePopupFlag(Integer popupFlag, String targetType, String clientType) {
        if (popupFlag != null) {
            return popupFlag == 1 ? 1 : 0;
        }
        if (TARGET_USER_ANNOUNCEMENT.equals(targetType) || TARGET_ADMIN_ANNOUNCEMENT.equals(targetType)) {
            return 1;
        }
        if (CLIENT_ADMIN.equals(clientType) || CLIENT_USER.equals(clientType)) {
            return 0;
        }
        return 0;
    }
}


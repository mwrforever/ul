package com.universe.life.domain.repository;

import com.universe.life.domain.entity.NotificationEntity;
import java.util.List;
import java.util.Optional;

public interface NotificationRepository {
    NotificationEntity saveNotification(NotificationEntity notificationEntity);
    Optional<NotificationEntity> findById(Long id);
    List<NotificationEntity> queryByUserId(Long userId);
}


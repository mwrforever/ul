package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.domain.repository.NotificationRepository;
import com.universe.life.interfaces.rest.dto.NotificationCreateDTO;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class NotificationAppService {

    private final NotificationRepository notificationRepository;

    public NotificationAppService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Long createNotification(NotificationCreateDTO notificationCreateDTO) {
        NotificationEntity notificationEntity = new NotificationEntity();
        notificationEntity.setUserId(notificationCreateDTO.getUserId());
        notificationEntity.setTitle(notificationCreateDTO.getTitle());
        notificationEntity.setContent(notificationCreateDTO.getContent());
        notificationEntity.setReadFlag(0);
        notificationEntity.setCreateTime(LocalDateTime.now());
        notificationEntity.setUpdateTime(LocalDateTime.now());
        notificationEntity.setDeleted(0);
        notificationEntity.setVersion(0);
        return notificationRepository.saveNotification(notificationEntity).getId();
    }

    public List<NotificationEntity> queryNotificationList(Long userId) {
        return notificationRepository.queryByUserId(userId);
    }

    public NotificationEntity markRead(Long notificationId) {
        NotificationEntity notificationEntity = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new BizException(404, "notification not found"));
        if (notificationEntity.getReadFlag() == 1) {
            return notificationEntity;
        }
        notificationEntity.setReadFlag(1);
        notificationEntity.setReadTime(LocalDateTime.now());
        notificationEntity.setUpdateTime(LocalDateTime.now());
        return notificationRepository.saveNotification(notificationEntity);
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
}

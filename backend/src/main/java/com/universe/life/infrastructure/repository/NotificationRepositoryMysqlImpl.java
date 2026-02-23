package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.domain.repository.NotificationRepository;
import com.universe.life.infrastructure.persistence.mapper.NotificationMapper;
import com.universe.life.infrastructure.persistence.po.NotificationPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class NotificationRepositoryMysqlImpl implements NotificationRepository {

    private final NotificationMapper notificationMapper;

    public NotificationRepositoryMysqlImpl(NotificationMapper notificationMapper) {
        this.notificationMapper = notificationMapper;
    }

    @Override
    public NotificationEntity saveNotification(NotificationEntity notificationEntity) {
        NotificationPO po = toPO(notificationEntity);
        if (po.getId() == null) {
            notificationMapper.insert(po);
            notificationEntity.setId(po.getId());
            return notificationEntity;
        }
        notificationMapper.updateById(po);
        return notificationEntity;
    }

    @Override
    public Optional<NotificationEntity> findById(Long id) {
        return Optional.ofNullable(toEntity(notificationMapper.selectById(id)));
    }

    @Override
    public List<NotificationEntity> queryByUserId(Long userId) {
        LambdaQueryWrapper<NotificationPO> wrapper = new LambdaQueryWrapper<NotificationPO>()
                .eq(NotificationPO::getUserId, userId)
                .orderByDesc(NotificationPO::getCreateTime);
        List<NotificationPO> poList = notificationMapper.selectList(wrapper);
        List<NotificationEntity> result = new ArrayList<>(poList.size());
        for (NotificationPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private NotificationPO toPO(NotificationEntity entity) {
        NotificationPO po = new NotificationPO();
        po.setId(entity.getId());
        po.setUserId(entity.getUserId());
        po.setTargetType(entity.getTargetType());
        po.setTargetId(entity.getTargetId());
        po.setClientType(entity.getClientType());
        po.setTitle(entity.getTitle());
        po.setContent(entity.getContent());
        po.setPopupFlag(entity.getPopupFlag());
        po.setExpireTime(entity.getExpireTime());
        po.setReadFlag(entity.getReadFlag());
        po.setReadTime(entity.getReadTime());
        po.setDismissedFlag(entity.getDismissedFlag());
        po.setDismissedTime(entity.getDismissedTime());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private NotificationEntity toEntity(NotificationPO po) {
        if (po == null) {
            return null;
        }
        NotificationEntity entity = new NotificationEntity();
        entity.setId(po.getId());
        entity.setUserId(po.getUserId());
        entity.setTargetType(po.getTargetType());
        entity.setTargetId(po.getTargetId());
        entity.setClientType(po.getClientType());
        entity.setTitle(po.getTitle());
        entity.setContent(po.getContent());
        entity.setPopupFlag(po.getPopupFlag());
        entity.setExpireTime(po.getExpireTime());
        entity.setReadFlag(po.getReadFlag());
        entity.setReadTime(po.getReadTime());
        entity.setDismissedFlag(po.getDismissedFlag());
        entity.setDismissedTime(po.getDismissedTime());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

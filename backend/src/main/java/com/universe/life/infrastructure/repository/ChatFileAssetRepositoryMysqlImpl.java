package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.ChatFileAssetEntity;
import com.universe.life.domain.enums.ChatFileAssetStatus;
import com.universe.life.domain.repository.ChatFileAssetRepository;
import com.universe.life.infrastructure.persistence.mapper.ChatFileAssetMapper;
import com.universe.life.infrastructure.persistence.po.ChatFileAssetPO;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class ChatFileAssetRepositoryMysqlImpl implements ChatFileAssetRepository {
    private final ChatFileAssetMapper chatFileAssetMapper;

    public ChatFileAssetRepositoryMysqlImpl(ChatFileAssetMapper chatFileAssetMapper) {
        this.chatFileAssetMapper = chatFileAssetMapper;
    }

    @Override
    public ChatFileAssetEntity save(ChatFileAssetEntity entity) {
        ChatFileAssetPO po = toPO(entity);
        if (po.getId() == null) {
            chatFileAssetMapper.insert(po);
            entity.setId(po.getId());
            return entity;
        }
        chatFileAssetMapper.updateById(po);
        return entity;
    }

    @Override
    public Optional<ChatFileAssetEntity> findBySessionIdAndTempObjectKeyAndUploaderUserId(
            String sessionId, String tempObjectKey, Long uploaderUserId) {
        LambdaQueryWrapper<ChatFileAssetPO> wrapper = new LambdaQueryWrapper<ChatFileAssetPO>()
                .eq(ChatFileAssetPO::getSessionId, sessionId)
                .eq(ChatFileAssetPO::getTempObjectKey, tempObjectKey)
                .eq(ChatFileAssetPO::getUploaderUserId, uploaderUserId)
                .orderByDesc(ChatFileAssetPO::getId)
                .last("limit 1");
        return Optional.ofNullable(toEntity(chatFileAssetMapper.selectOne(wrapper)));
    }

    @Override
    public Optional<ChatFileAssetEntity> findByFormalObjectKey(String formalObjectKey) {
        LambdaQueryWrapper<ChatFileAssetPO> wrapper = new LambdaQueryWrapper<ChatFileAssetPO>()
                .eq(ChatFileAssetPO::getFormalObjectKey, formalObjectKey)
                .eq(ChatFileAssetPO::getStatus, ChatFileAssetStatus.COMMITTED.name())
                .last("limit 1");
        return Optional.ofNullable(toEntity(chatFileAssetMapper.selectOne(wrapper)));
    }

    @Override
    public List<ChatFileAssetEntity> findCommittedByFormalObjectKeys(List<String> formalObjectKeys) {
        if (formalObjectKeys == null || formalObjectKeys.isEmpty()) {
            return Collections.emptyList();
        }
        LambdaQueryWrapper<ChatFileAssetPO> wrapper = new LambdaQueryWrapper<ChatFileAssetPO>()
                .in(ChatFileAssetPO::getFormalObjectKey, formalObjectKeys)
                .eq(ChatFileAssetPO::getStatus, ChatFileAssetStatus.COMMITTED.name());
        List<ChatFileAssetPO> poList = chatFileAssetMapper.selectList(wrapper);
        List<ChatFileAssetEntity> result = new ArrayList<>(poList.size());
        for (ChatFileAssetPO po : poList) {
            result.add(toEntity(po));
        }
        return result;
    }

    private ChatFileAssetPO toPO(ChatFileAssetEntity entity) {
        ChatFileAssetPO po = new ChatFileAssetPO();
        po.setId(entity.getId());
        po.setSessionId(entity.getSessionId());
        po.setUploaderUserId(entity.getUploaderUserId());
        po.setTempBucket(entity.getTempBucket());
        po.setTempObjectKey(entity.getTempObjectKey());
        po.setFormalBucket(entity.getFormalBucket());
        po.setFormalObjectKey(entity.getFormalObjectKey());
        po.setOriginalFileName(entity.getOriginalFileName());
        po.setContentType(entity.getContentType());
        po.setFileSize(entity.getFileSize());
        po.setStatus(entity.getStatus());
        po.setCommitTime(entity.getCommitTime());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setCreateBy(entity.getCreateBy());
        po.setUpdateBy(entity.getUpdateBy());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private ChatFileAssetEntity toEntity(ChatFileAssetPO po) {
        if (po == null) {
            return null;
        }
        ChatFileAssetEntity entity = new ChatFileAssetEntity();
        entity.setId(po.getId());
        entity.setSessionId(po.getSessionId());
        entity.setUploaderUserId(po.getUploaderUserId());
        entity.setTempBucket(po.getTempBucket());
        entity.setTempObjectKey(po.getTempObjectKey());
        entity.setFormalBucket(po.getFormalBucket());
        entity.setFormalObjectKey(po.getFormalObjectKey());
        entity.setOriginalFileName(po.getOriginalFileName());
        entity.setContentType(po.getContentType());
        entity.setFileSize(po.getFileSize());
        entity.setStatus(po.getStatus());
        entity.setCommitTime(po.getCommitTime());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setCreateBy(po.getCreateBy());
        entity.setUpdateBy(po.getUpdateBy());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}


package com.universe.life.domain.repository;

import com.universe.life.domain.entity.ChatFileAssetEntity;
import java.util.List;
import java.util.Optional;

public interface ChatFileAssetRepository {
    ChatFileAssetEntity save(ChatFileAssetEntity entity);

    Optional<ChatFileAssetEntity> findBySessionIdAndTempObjectKeyAndUploaderUserId(
            String sessionId, String tempObjectKey, Long uploaderUserId);

    Optional<ChatFileAssetEntity> findByFormalObjectKey(String formalObjectKey);

    List<ChatFileAssetEntity> findCommittedByFormalObjectKeys(List<String> formalObjectKeys);
}


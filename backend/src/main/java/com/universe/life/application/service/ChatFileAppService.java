package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.entity.ChatFileAssetEntity;
import com.universe.life.domain.enums.ChatFileAssetStatus;
import com.universe.life.domain.model.file.StoredObjectMetadata;
import com.universe.life.domain.model.file.TemporaryCredential;
import com.universe.life.domain.repository.ChatFileAssetRepository;
import com.universe.life.domain.repository.ChatFileProcessLockRepository;
import com.universe.life.domain.repository.ObjectStorageRepository;
import com.universe.life.domain.repository.TemporaryCredentialRepository;
import com.universe.life.domain.service.ChatFileDomainService;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileCommitDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignedItemDTO;
import com.universe.life.interfaces.rest.dto.ChatFileUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialRequestDTO;
import com.universe.life.interfaces.rest.dto.AppealFileCommitDTO;
import com.universe.life.interfaces.rest.dto.AppealUploadCredentialRequestDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class ChatFileAppService {
    private static final Logger log = LoggerFactory.getLogger(ChatFileAppService.class);

    private final ChatFileDomainService chatFileDomainService;
    private final ObjectStorageRepository objectStorageRepository;
    private final TemporaryCredentialRepository temporaryCredentialRepository;
    private final ChatFileAssetRepository chatFileAssetRepository;
    private final ChatFileProcessLockRepository chatFileProcessLockRepository;
    private final CosStorageProperties cosStorageProperties;
    private final SecurityUserContext securityUserContext;

    public ChatFileAppService(
            ChatFileDomainService chatFileDomainService,
            ObjectStorageRepository objectStorageRepository,
            TemporaryCredentialRepository temporaryCredentialRepository,
            ChatFileAssetRepository chatFileAssetRepository,
            ChatFileProcessLockRepository chatFileProcessLockRepository,
            CosStorageProperties cosStorageProperties,
            SecurityUserContext securityUserContext) {
        this.chatFileDomainService = chatFileDomainService;
        this.objectStorageRepository = objectStorageRepository;
        this.temporaryCredentialRepository = temporaryCredentialRepository;
        this.chatFileAssetRepository = chatFileAssetRepository;
        this.chatFileProcessLockRepository = chatFileProcessLockRepository;
        this.cosStorageProperties = cosStorageProperties;
        this.securityUserContext = securityUserContext;
    }

    public ChatUploadCredentialDTO createChatUploadCredential(ChatUploadCredentialRequestDTO requestDTO) {
        Long currentUserId = securityUserContext.requireUserId();
        String normalizedSessionId = chatFileDomainService.normalizeSessionId(requestDTO.getSessionId());
        chatFileDomainService.validateFileSize(requestDTO.getFileSize());

        String tempObjectKey = chatFileDomainService.buildTempObjectKey(LocalDateTime.now(), requestDTO.getFileName());
        TemporaryCredential credential = temporaryCredentialRepository.issueChatUploadCredential(tempObjectKey);
        LocalDateTime expireAt = LocalDateTime.ofInstant(Instant.ofEpochSecond(credential.expiredTime()), ZoneId.systemDefault());
        long cacheTtlSeconds = Math.max(0, credential.expiredTime() - Instant.now().getEpochSecond() - 30);

        // 先登记上传中资产，保证后续 commit/sign 可追踪。
        ChatFileAssetEntity assetEntity = new ChatFileAssetEntity();
        assetEntity.setSessionId(normalizedSessionId);
        assetEntity.setUploaderUserId(currentUserId);
        assetEntity.setTempBucket(cosStorageProperties.getEffectiveTempBucket());
        assetEntity.setTempObjectKey(tempObjectKey);
        assetEntity.setOriginalFileName(chatFileDomainService.sanitizeOriginalName(requestDTO.getFileName()));
        assetEntity.setContentType(requestDTO.getContentType());
        assetEntity.setFileSize(requestDTO.getFileSize());
        assetEntity.setStatus(ChatFileAssetStatus.UPLOADING.name());
        assetEntity.setCreateTime(LocalDateTime.now());
        assetEntity.setUpdateTime(LocalDateTime.now());
        assetEntity.setCreateBy(currentUserId);
        assetEntity.setUpdateBy(currentUserId);
        assetEntity.setDeleted(0);
        assetEntity.setVersion(0);
        chatFileAssetRepository.save(assetEntity);

        return new ChatUploadCredentialDTO(
                cosStorageProperties.getEffectiveTempBucket(),
                cosStorageProperties.getRegion(),
                tempObjectKey,
                credential.tmpSecretId(),
                credential.tmpSecretKey(),
                credential.sessionToken(),
                credential.startTime(),
                credential.expiredTime(),
                expireAt,
                cacheTtlSeconds);
    }

    public ChatFileUploadResultDTO commitChatUploadedFile(ChatFileCommitDTO commitDTO) {
        Long currentUserId = securityUserContext.requireUserId();
        String normalizedSessionId = chatFileDomainService.normalizeSessionId(commitDTO.getSessionId());
        String tempObjectKey = chatFileDomainService.normalizeObjectKey(commitDTO.getTempObjectKey());
        chatFileDomainService.validateTempObjectKey(tempObjectKey);

        ChatFileAssetEntity assetEntity = chatFileAssetRepository
                .findBySessionIdAndTempObjectKeyAndUploaderUserId(normalizedSessionId, tempObjectKey, currentUserId)
                .orElseThrow(() -> new BizException(400, ErrorMessageConstants.CHAT_FILE_ASSET_NOT_FOUND));

        // 已提交的请求直接幂等返回，避免重复搬迁。
        if (ChatFileAssetStatus.COMMITTED.name().equals(assetEntity.getStatus())
                && assetEntity.getFormalObjectKey() != null
                && !assetEntity.getFormalObjectKey().isBlank()) {
            return buildUploadResultFromCommittedAsset(assetEntity, commitDTO.getContentType());
        }

        if (!chatFileProcessLockRepository.tryLockCommit(tempObjectKey)) {
            throw new BizException(409, ErrorMessageConstants.CHAT_FILE_COMMIT_PROCESSING);
        }

        String formalObjectKey = chatFileDomainService.buildFormalObjectKey(LocalDateTime.now(), commitDTO.getOriginalFileName());
        String tempBucket = cosStorageProperties.getEffectiveTempBucket();
        String formalBucket = cosStorageProperties.getEffectiveFormalBucket();
        try {
            objectStorageRepository.copyObject(tempBucket, tempObjectKey, formalBucket, formalObjectKey);
            objectStorageRepository.deleteObject(tempBucket, tempObjectKey);

            StoredObjectMetadata metadata = objectStorageRepository.getObjectMetadata(formalBucket, formalObjectKey);
            String contentType = chatFileDomainService.resolveContentType(metadata.contentType(), commitDTO.getContentType());

            assetEntity.setFormalBucket(formalBucket);
            assetEntity.setFormalObjectKey(formalObjectKey);
            assetEntity.setStatus(ChatFileAssetStatus.COMMITTED.name());
            assetEntity.setCommitTime(LocalDateTime.now());
            assetEntity.setContentType(contentType);
            assetEntity.setFileSize(metadata.contentLength());
            assetEntity.setUpdateTime(LocalDateTime.now());
            assetEntity.setUpdateBy(currentUserId);
            chatFileAssetRepository.save(assetEntity);

            return buildUploadResult(assetEntity, metadata.contentLength(), contentType);
        } catch (Exception exception) {
            assetEntity.setStatus(ChatFileAssetStatus.FAILED.name());
            assetEntity.setUpdateTime(LocalDateTime.now());
            assetEntity.setUpdateBy(currentUserId);
            chatFileAssetRepository.save(assetEntity);
            log.warn("chat file commit failed, tempObjectKey={}, formalObjectKey={}", tempObjectKey, formalObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        } finally {
            chatFileProcessLockRepository.unlockCommit(tempObjectKey);
        }
    }

    public FileDownloadUrlDTO signChatFile(ChatFileSignRequestDTO requestDTO) {
        String objectKey = chatFileDomainService.normalizeObjectKey(requestDTO.getObjectKey());
        ensureObjectKeyCommitted(objectKey);
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        String url = objectStorageRepository.signDownloadUrl(cosStorageProperties.getEffectiveFormalBucket(), objectKey, expireAt);
        return new FileDownloadUrlDTO(url, expireAt);
    }

    public ChatFileBatchSignResultDTO signChatFiles(ChatFileBatchSignRequestDTO requestDTO) {
        List<String> objectKeys = requestDTO.getObjectKeys();
        int size = objectKeys == null ? 0 : objectKeys.size();
        chatFileDomainService.validateBatchSignCount(size);

        List<String> normalizedKeys = objectKeys.stream().map(chatFileDomainService::normalizeObjectKey).toList();
        List<ChatFileAssetEntity> committedAssets = chatFileAssetRepository.findCommittedByFormalObjectKeys(normalizedKeys);
        Map<String, ChatFileAssetEntity> committedMap = new HashMap<>();
        for (ChatFileAssetEntity asset : committedAssets) {
            committedMap.put(asset.getFormalObjectKey(), asset);
        }
        for (String normalizedKey : normalizedKeys) {
            if (!committedMap.containsKey(normalizedKey)) {
                throw new BizException(400, ErrorMessageConstants.CHAT_FILE_ASSET_NOT_COMMITTED);
            }
        }

        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        List<ChatFileSignedItemDTO> items = normalizedKeys.stream()
                .map(objectKey -> new ChatFileSignedItemDTO(
                        objectKey,
                        objectStorageRepository.signDownloadUrl(cosStorageProperties.getEffectiveFormalBucket(), objectKey, expireAt),
                        expireAt))
                .toList();
        return new ChatFileBatchSignResultDTO(items);
    }

    private ChatFileUploadResultDTO buildUploadResultFromCommittedAsset(ChatFileAssetEntity assetEntity, String fallbackContentType) {
        String contentType = chatFileDomainService.resolveContentType(assetEntity.getContentType(), fallbackContentType);
        long fileSize = assetEntity.getFileSize() == null ? 0L : assetEntity.getFileSize();
        return buildUploadResult(assetEntity, fileSize, contentType);
    }

    private ChatFileUploadResultDTO buildUploadResult(ChatFileAssetEntity assetEntity, long fileSize, String contentType) {
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        String signedUrl = objectStorageRepository.signDownloadUrl(
                cosStorageProperties.getEffectiveFormalBucket(),
                assetEntity.getFormalObjectKey(),
                expireAt);
        return new ChatFileUploadResultDTO(
                assetEntity.getFormalObjectKey(),
                signedUrl,
                chatFileDomainService.fileNameFromObjectKey(assetEntity.getFormalObjectKey()),
                chatFileDomainService.sanitizeOriginalName(assetEntity.getOriginalFileName()),
                fileSize,
                contentType,
                LocalDateTime.now());
    }

    private void ensureObjectKeyCommitted(String objectKey) {
        chatFileAssetRepository
                .findByFormalObjectKey(objectKey)
                .orElseThrow(() -> new BizException(400, ErrorMessageConstants.CHAT_FILE_ASSET_NOT_COMMITTED));
    }

    private int resolveChatSignExpireMinutes() {
        int minutes = cosStorageProperties.getChatSignExpireMinutes();
        return Math.max(1, Math.min(minutes, 180));
    }

    // 申诉文件上传相关方法（复用聊天文件基础设施，但简化流程）
    public ChatUploadCredentialDTO createAppealUploadCredential(AppealUploadCredentialRequestDTO requestDTO) {
        Long currentUserId = securityUserContext.requireUserId();
        chatFileDomainService.validateFileSize(requestDTO.getFileSize());

        String tempObjectKey = chatFileDomainService.buildTempObjectKey(LocalDateTime.now(), requestDTO.getFileName());
        TemporaryCredential credential = temporaryCredentialRepository.issueChatUploadCredential(tempObjectKey);
        LocalDateTime expireAt = LocalDateTime.ofInstant(Instant.ofEpochSecond(credential.expiredTime()), ZoneId.systemDefault());
        long cacheTtlSeconds = Math.max(0, credential.expiredTime() - Instant.now().getEpochSecond() - 30);

        // 使用"appeal_"前缀作为sessionId标识申诉文件
        ChatFileAssetEntity assetEntity = new ChatFileAssetEntity();
        assetEntity.setSessionId("appeal_" + currentUserId);
        assetEntity.setUploaderUserId(currentUserId);
        assetEntity.setTempBucket(cosStorageProperties.getEffectiveTempBucket());
        assetEntity.setTempObjectKey(tempObjectKey);
        assetEntity.setOriginalFileName(chatFileDomainService.sanitizeOriginalName(requestDTO.getFileName()));
        assetEntity.setContentType(requestDTO.getContentType());
        assetEntity.setFileSize(requestDTO.getFileSize());
        assetEntity.setStatus(ChatFileAssetStatus.UPLOADING.name());
        assetEntity.setCreateTime(LocalDateTime.now());
        assetEntity.setUpdateTime(LocalDateTime.now());
        assetEntity.setCreateBy(currentUserId);
        assetEntity.setUpdateBy(currentUserId);
        assetEntity.setDeleted(0);
        assetEntity.setVersion(0);
        chatFileAssetRepository.save(assetEntity);

        return new ChatUploadCredentialDTO(
                cosStorageProperties.getEffectiveTempBucket(),
                cosStorageProperties.getRegion(),
                tempObjectKey,
                credential.tmpSecretId(),
                credential.tmpSecretKey(),
                credential.sessionToken(),
                credential.startTime(),
                credential.expiredTime(),
                expireAt,
                cacheTtlSeconds);
    }

    public ChatFileUploadResultDTO commitAppealUploadedFile(AppealFileCommitDTO commitDTO) {
        Long currentUserId = securityUserContext.requireUserId();
        String tempObjectKey = chatFileDomainService.normalizeObjectKey(commitDTO.getTempObjectKey());
        chatFileDomainService.validateTempObjectKey(tempObjectKey);

        String sessionId = "appeal_" + currentUserId;
        ChatFileAssetEntity assetEntity = chatFileAssetRepository
                .findBySessionIdAndTempObjectKeyAndUploaderUserId(sessionId, tempObjectKey, currentUserId)
                .orElseThrow(() -> new BizException(400, ErrorMessageConstants.CHAT_FILE_ASSET_NOT_FOUND));

        // 已提交的请求直接幂等返回
        if (ChatFileAssetStatus.COMMITTED.name().equals(assetEntity.getStatus())
                && assetEntity.getFormalObjectKey() != null
                && !assetEntity.getFormalObjectKey().isBlank()) {
            return buildUploadResultFromCommittedAsset(assetEntity, commitDTO.getContentType());
        }

        if (!chatFileProcessLockRepository.tryLockCommit(tempObjectKey)) {
            throw new BizException(409, ErrorMessageConstants.CHAT_FILE_COMMIT_PROCESSING);
        }

        String formalObjectKey = chatFileDomainService.buildFormalObjectKey(LocalDateTime.now(), commitDTO.getOriginalFileName());
        String tempBucket = cosStorageProperties.getEffectiveTempBucket();
        String formalBucket = cosStorageProperties.getEffectiveFormalBucket();
        try {
            objectStorageRepository.copyObject(tempBucket, tempObjectKey, formalBucket, formalObjectKey);
            objectStorageRepository.deleteObject(tempBucket, tempObjectKey);

            StoredObjectMetadata metadata = objectStorageRepository.getObjectMetadata(formalBucket, formalObjectKey);
            String contentType = chatFileDomainService.resolveContentType(metadata.contentType(), commitDTO.getContentType());

            assetEntity.setFormalBucket(formalBucket);
            assetEntity.setFormalObjectKey(formalObjectKey);
            assetEntity.setStatus(ChatFileAssetStatus.COMMITTED.name());
            assetEntity.setCommitTime(LocalDateTime.now());
            assetEntity.setContentType(contentType);
            assetEntity.setFileSize(metadata.contentLength());
            assetEntity.setUpdateTime(LocalDateTime.now());
            assetEntity.setUpdateBy(currentUserId);
            chatFileAssetRepository.save(assetEntity);

            return buildUploadResult(assetEntity, metadata.contentLength(), contentType);
        } catch (Exception exception) {
            assetEntity.setStatus(ChatFileAssetStatus.FAILED.name());
            assetEntity.setUpdateTime(LocalDateTime.now());
            assetEntity.setUpdateBy(currentUserId);
            chatFileAssetRepository.save(assetEntity);
            log.warn("appeal file commit failed, tempObjectKey={}, formalObjectKey={}", tempObjectKey, formalObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        } finally {
            chatFileProcessLockRepository.unlockCommit(tempObjectKey);
        }
    }
}


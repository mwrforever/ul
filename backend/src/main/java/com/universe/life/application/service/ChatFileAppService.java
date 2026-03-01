package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.model.file.StoredObjectMetadata;
import com.universe.life.domain.model.file.TemporaryCredential;
import com.universe.life.domain.repository.ObjectStorageRepository;
import com.universe.life.domain.repository.TemporaryCredentialRepository;
import com.universe.life.domain.service.ChatFileDomainService;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignResultDTO;
import com.universe.life.interfaces.rest.dto.ChatFileCommitDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignedItemDTO;
import com.universe.life.interfaces.rest.dto.ChatFileUploadResultDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialRequestDTO;
import com.universe.life.interfaces.rest.dto.FileDownloadUrlDTO;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class ChatFileAppService {
    private static final Logger log = LoggerFactory.getLogger(ChatFileAppService.class);

    private final ChatFileDomainService chatFileDomainService;
    private final ObjectStorageRepository objectStorageRepository;
    private final TemporaryCredentialRepository temporaryCredentialRepository;
    private final CosStorageProperties cosStorageProperties;

    public ChatFileAppService(
            ChatFileDomainService chatFileDomainService,
            ObjectStorageRepository objectStorageRepository,
            TemporaryCredentialRepository temporaryCredentialRepository,
            CosStorageProperties cosStorageProperties) {
        this.chatFileDomainService = chatFileDomainService;
        this.objectStorageRepository = objectStorageRepository;
        this.temporaryCredentialRepository = temporaryCredentialRepository;
        this.cosStorageProperties = cosStorageProperties;
    }

    public ChatUploadCredentialDTO createChatUploadCredential(ChatUploadCredentialRequestDTO requestDTO) {
        chatFileDomainService.validateFileSize(requestDTO.getFileSize());
        String tempObjectKey = chatFileDomainService.buildTempObjectKey(LocalDateTime.now(), requestDTO.getFileName());
        TemporaryCredential credential = temporaryCredentialRepository.issueChatUploadCredential(tempObjectKey);
        LocalDateTime expireAt = LocalDateTime.ofInstant(Instant.ofEpochSecond(credential.expiredTime()), ZoneId.systemDefault());
        return new ChatUploadCredentialDTO(
                cosStorageProperties.getEffectiveTempBucket(),
                cosStorageProperties.getRegion(),
                tempObjectKey,
                credential.tmpSecretId(),
                credential.tmpSecretKey(),
                credential.sessionToken(),
                credential.startTime(),
                credential.expiredTime(),
                expireAt);
    }

    public ChatFileUploadResultDTO commitChatUploadedFile(ChatFileCommitDTO commitDTO) {
        String tempObjectKey = chatFileDomainService.normalizeObjectKey(commitDTO.getTempObjectKey());
        chatFileDomainService.validateTempObjectKey(tempObjectKey);
        String formalObjectKey = chatFileDomainService.buildFormalObjectKey(LocalDateTime.now(), commitDTO.getOriginalFileName());
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        String tempBucket = cosStorageProperties.getEffectiveTempBucket();
        String formalBucket = cosStorageProperties.getBucket();
        try {
            objectStorageRepository.copyObject(tempBucket, tempObjectKey, formalBucket, formalObjectKey);
            objectStorageRepository.deleteObject(tempBucket, tempObjectKey);

            StoredObjectMetadata metadata = objectStorageRepository.getObjectMetadata(formalBucket, formalObjectKey);
            String contentType = chatFileDomainService.resolveContentType(metadata.contentType(), commitDTO.getContentType());
            String signedUrl = objectStorageRepository.signDownloadUrl(formalBucket, formalObjectKey, expireAt);
            return new ChatFileUploadResultDTO(
                    formalObjectKey,
                    signedUrl,
                    chatFileDomainService.fileNameFromObjectKey(formalObjectKey),
                    chatFileDomainService.sanitizeOriginalName(commitDTO.getOriginalFileName()),
                    metadata.contentLength(),
                    contentType,
                    LocalDateTime.now());
        } catch (Exception exception) {
            log.warn("chat file commit failed, tempObjectKey={}, formalObjectKey={}", tempObjectKey, formalObjectKey, exception);
            throw new BizException(500, ErrorMessageConstants.CHAT_FILE_COMMIT_FAILED);
        }
    }

    public FileDownloadUrlDTO signChatFile(ChatFileSignRequestDTO requestDTO) {
        String objectKey = chatFileDomainService.normalizeObjectKey(requestDTO.getObjectKey());
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        String url = objectStorageRepository.signDownloadUrl(cosStorageProperties.getBucket(), objectKey, expireAt);
        return new FileDownloadUrlDTO(url, expireAt);
    }

    public ChatFileBatchSignResultDTO signChatFiles(ChatFileBatchSignRequestDTO requestDTO) {
        List<String> objectKeys = requestDTO.getObjectKeys();
        int size = objectKeys == null ? 0 : objectKeys.size();
        chatFileDomainService.validateBatchSignCount(size);
        LocalDateTime expireAt = LocalDateTime.now().plusMinutes(resolveChatSignExpireMinutes());
        List<ChatFileSignedItemDTO> items = objectKeys == null ? null : objectKeys.stream()
                .map(chatFileDomainService::normalizeObjectKey)
                .map(objectKey -> new ChatFileSignedItemDTO(
                        objectKey,
                        objectStorageRepository.signDownloadUrl(cosStorageProperties.getBucket(), objectKey, expireAt),
                        expireAt))
                .toList();
        return new ChatFileBatchSignResultDTO(items);
    }

    private int resolveChatSignExpireMinutes() {
        int minutes = cosStorageProperties.getChatSignExpireMinutes();
        return Math.max(1, Math.min(minutes, 180));
    }
}

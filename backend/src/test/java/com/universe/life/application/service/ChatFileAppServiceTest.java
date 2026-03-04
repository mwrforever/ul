package com.universe.life.application.service;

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
import com.universe.life.interfaces.rest.dto.ChatFileCommitDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialRequestDTO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.ArgumentMatchers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatFileAppServiceTest {

    @Mock
    private ObjectStorageRepository objectStorageRepository;
    @Mock
    private TemporaryCredentialRepository temporaryCredentialRepository;
    @Mock
    private ChatFileAssetRepository chatFileAssetRepository;
    @Mock
    private ChatFileProcessLockRepository chatFileProcessLockRepository;
    @Mock
    private SecurityUserContext securityUserContext;

    @Test
    void createCredentialCommitAndSignShouldWork() {
        CosStorageProperties properties = new CosStorageProperties();
        properties.setFormalBucket("formal-1300000000");
        properties.setTempBucket("temp-1300000000");
        properties.setRegion("ap-guangzhou");
        properties.setChatSignExpireMinutes(30);

        ChatFileAppService chatFileAppService = new ChatFileAppService(
                new ChatFileDomainService(),
                objectStorageRepository,
                temporaryCredentialRepository,
                chatFileAssetRepository,
                chatFileProcessLockRepository,
                properties,
                securityUserContext);

        when(securityUserContext.requireUserId()).thenReturn(10001L);

        ChatUploadCredentialRequestDTO credentialRequest = new ChatUploadCredentialRequestDTO();
        credentialRequest.setSessionId("s-001");
        credentialRequest.setFileName("photo.png");
        credentialRequest.setFileSize(1024L);
        credentialRequest.setContentType("image/png");

        when(temporaryCredentialRepository.issueChatUploadCredential(ArgumentMatchers.startsWith("chat-temp/")))
                .thenReturn(new TemporaryCredential("id", "key", "token", 1700000000L, 4700001800L));
        doAnswer(invocation -> invocation.getArgument(0)).when(chatFileAssetRepository).save(ArgumentMatchers.any());

        var credential = chatFileAppService.createChatUploadCredential(credentialRequest);
        Assertions.assertEquals("temp-1300000000", credential.tempBucket());
        Assertions.assertTrue(credential.tempObjectKey().startsWith("chat-temp/"));
        Assertions.assertTrue(credential.credentialCacheTtlSeconds() > 0);

        ChatFileAssetEntity uploadingAsset = new ChatFileAssetEntity();
        uploadingAsset.setId(1L);
        uploadingAsset.setSessionId("s-001");
        uploadingAsset.setUploaderUserId(10001L);
        uploadingAsset.setTempBucket("temp-1300000000");
        uploadingAsset.setTempObjectKey(credential.tempObjectKey());
        uploadingAsset.setOriginalFileName("photo.png");
        uploadingAsset.setStatus(ChatFileAssetStatus.UPLOADING.name());
        when(chatFileAssetRepository.findBySessionIdAndTempObjectKeyAndUploaderUserId(
                        "s-001",
                        credential.tempObjectKey(),
                        10001L))
                .thenReturn(Optional.of(uploadingAsset));

        ChatFileCommitDTO commitDTO = new ChatFileCommitDTO();
        commitDTO.setSessionId("s-001");
        commitDTO.setTempObjectKey(credential.tempObjectKey());
        commitDTO.setOriginalFileName("photo.png");
        commitDTO.setContentType("image/png");

        when(chatFileProcessLockRepository.tryLockCommit(credential.tempObjectKey())).thenReturn(true);
        when(objectStorageRepository.getObjectMetadata(
                        ArgumentMatchers.eq("formal-1300000000"),
                        ArgumentMatchers.startsWith("chat/")))
                .thenReturn(new StoredObjectMetadata(2048L, "image/png"));
        when(objectStorageRepository.signDownloadUrl(
                        ArgumentMatchers.eq("formal-1300000000"),
                        ArgumentMatchers.startsWith("chat/"),
                        ArgumentMatchers.any()))
                .thenReturn("https://example.com/signed.png");

        var commitResult = chatFileAppService.commitChatUploadedFile(commitDTO);
        Assertions.assertTrue(commitResult.objectKey().startsWith("chat/"));
        Assertions.assertEquals("https://example.com/signed.png", commitResult.fileUrl());
        verify(objectStorageRepository)
                .copyObject("temp-1300000000", credential.tempObjectKey(), "formal-1300000000", commitResult.objectKey());
        verify(objectStorageRepository).deleteObject("temp-1300000000", credential.tempObjectKey());
        verify(chatFileProcessLockRepository).unlockCommit(credential.tempObjectKey());

        when(chatFileAssetRepository.findByFormalObjectKey(commitResult.objectKey())).thenReturn(Optional.of(uploadingAsset));
        ChatFileSignRequestDTO signRequestDTO = new ChatFileSignRequestDTO();
        signRequestDTO.setObjectKey(commitResult.objectKey());
        when(objectStorageRepository.signDownloadUrl(
                        ArgumentMatchers.eq("formal-1300000000"),
                        ArgumentMatchers.eq(commitResult.objectKey()),
                        ArgumentMatchers.any()))
                .thenReturn("https://example.com/one.png");
        var signResult = chatFileAppService.signChatFile(signRequestDTO);
        Assertions.assertEquals("https://example.com/one.png", signResult.downloadUrl());

        ChatFileBatchSignRequestDTO batchSignRequestDTO = new ChatFileBatchSignRequestDTO();
        batchSignRequestDTO.setObjectKeys(List.of("chat/2026/02/24/a.png", "chat/2026/02/24/b.png"));
        List<ChatFileAssetEntity> batchAssets = new ArrayList<>();
        ChatFileAssetEntity a = new ChatFileAssetEntity();
        a.setFormalObjectKey("chat/2026/02/24/a.png");
        ChatFileAssetEntity b = new ChatFileAssetEntity();
        b.setFormalObjectKey("chat/2026/02/24/b.png");
        batchAssets.add(a);
        batchAssets.add(b);
        when(chatFileAssetRepository.findCommittedByFormalObjectKeys(ArgumentMatchers.anyList())).thenReturn(batchAssets);
        when(objectStorageRepository.signDownloadUrl(
                        ArgumentMatchers.eq("formal-1300000000"),
                        ArgumentMatchers.anyString(),
                        ArgumentMatchers.any()))
                .thenReturn("https://example.com/batch.png");
        var batchResult = chatFileAppService.signChatFiles(batchSignRequestDTO);
        Assertions.assertEquals(2, batchResult.items().size());

        ArgumentCaptor<ChatFileAssetEntity> captor = ArgumentCaptor.forClass(ChatFileAssetEntity.class);
        verify(chatFileAssetRepository, org.mockito.Mockito.atLeastOnce()).save(captor.capture());
    }
}


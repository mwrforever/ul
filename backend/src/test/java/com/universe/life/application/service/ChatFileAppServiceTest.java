package com.universe.life.application.service;

import com.universe.life.domain.model.file.StoredObjectMetadata;
import com.universe.life.domain.model.file.TemporaryCredential;
import com.universe.life.domain.repository.ObjectStorageRepository;
import com.universe.life.domain.repository.TemporaryCredentialRepository;
import com.universe.life.domain.service.ChatFileDomainService;
import com.universe.life.infrastructure.config.properties.CosStorageProperties;
import com.universe.life.interfaces.rest.dto.ChatFileBatchSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatFileCommitDTO;
import com.universe.life.interfaces.rest.dto.ChatFileSignRequestDTO;
import com.universe.life.interfaces.rest.dto.ChatUploadCredentialRequestDTO;
import java.util.List;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatFileAppServiceTest {

    @Mock
    private ObjectStorageRepository objectStorageRepository;

    @Mock
    private TemporaryCredentialRepository temporaryCredentialRepository;

    @Test
    void createCredentialCommitAndSignShouldWork() {
        CosStorageProperties properties = new CosStorageProperties();
        properties.setBucket("formal-1300000000");
        properties.setTempBucket("temp-1300000000");
        properties.setRegion("ap-guangzhou");
        properties.setChatSignExpireMinutes(30);

        ChatFileAppService chatFileAppService = new ChatFileAppService(
                new ChatFileDomainService(),
                objectStorageRepository,
                temporaryCredentialRepository,
                properties);

        ChatUploadCredentialRequestDTO credentialRequest = new ChatUploadCredentialRequestDTO();
        credentialRequest.setFileName("photo.png");
        credentialRequest.setFileSize(1024L);
        credentialRequest.setContentType("image/png");

        when(temporaryCredentialRepository.issueChatUploadCredential(ArgumentMatchers.startsWith("chat-temp/")))
                .thenReturn(new TemporaryCredential("id", "key", "token", 1700000000L, 1700001800L));

        var credential = chatFileAppService.createChatUploadCredential(credentialRequest);
        Assertions.assertEquals("temp-1300000000", credential.tempBucket());
        Assertions.assertTrue(credential.tempObjectKey().startsWith("chat-temp/"));
        Assertions.assertTrue(credential.tempObjectKey().contains("/"));

        ChatFileCommitDTO commitDTO = new ChatFileCommitDTO();
        commitDTO.setTempObjectKey(credential.tempObjectKey());
        commitDTO.setOriginalFileName("photo.png");
        commitDTO.setContentType("image/png");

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
        when(objectStorageRepository.signDownloadUrl(
                        ArgumentMatchers.eq("formal-1300000000"),
                        ArgumentMatchers.anyString(),
                        ArgumentMatchers.any()))
                .thenReturn("https://example.com/batch.png");
        var batchResult = chatFileAppService.signChatFiles(batchSignRequestDTO);
        Assertions.assertEquals(2, batchResult.items().size());
    }

}

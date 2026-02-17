package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.FileUploadPolicyRequestDTO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;

@SpringBootTest
class FileAppServiceTest {

    @Autowired
    private FileAppService fileAppService;

    @Test
    void createUploadAndDownloadPolicyShouldSuccess() {
        FileUploadPolicyRequestDTO requestDTO = new FileUploadPolicyRequestDTO();
        requestDTO.setFileName("avatar.png");
        var upload = fileAppService.createUploadPolicy(requestDTO);
        Assertions.assertNotNull(upload.uploadHost());
        Assertions.assertNotNull(upload.objectKey());
        Assertions.assertNotNull(upload.policyToken());
        Assertions.assertTrue(upload.objectKey().contains("avatar.png"));

        var download = fileAppService.createDownloadUrl(upload.objectKey());
        Assertions.assertNotNull(download.downloadUrl());
        Assertions.assertTrue(download.downloadUrl().contains("signature="));
    }

    @Test
    void uploadAvatarShouldSuccess() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.png",
                "image/png",
                new byte[] {1, 2, 3, 4});
        var result = fileAppService.uploadAvatar(file);
        Assertions.assertNotNull(result.avatarUrl());
        Assertions.assertTrue(result.avatarUrl().startsWith("/api/files/avatar/"));

        var resource = fileAppService.loadAvatar(result.fileName());
        Assertions.assertTrue(resource.exists());
    }
}

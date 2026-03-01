package com.universe.life.domain.service;

import com.universe.life.common.exception.BizException;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class ChatFileDomainServiceTest {

    private final ChatFileDomainService chatFileDomainService = new ChatFileDomainService();

    @Test
    void buildObjectKeyShouldUseDailyDirectory() {
        LocalDateTime fixedTime = LocalDateTime.of(2026, 2, 24, 10, 20, 30);

        String tempKey = chatFileDomainService.buildTempObjectKey(fixedTime, "image.png");
        String formalKey = chatFileDomainService.buildFormalObjectKey(fixedTime, "image.png");

        Assertions.assertTrue(tempKey.startsWith("chat-temp/2026/02/24/"));
        Assertions.assertTrue(formalKey.startsWith("chat/2026/02/24/"));
        Assertions.assertTrue(tempKey.endsWith("-image.png"));
        Assertions.assertTrue(formalKey.endsWith("-image.png"));
    }

    @Test
    void validateTempObjectKeyShouldRejectInvalidPrefix() {
        BizException exception = Assertions.assertThrows(
                BizException.class,
                () -> chatFileDomainService.validateTempObjectKey("chat/2026/02/24/file.png"));
        Assertions.assertEquals(400, exception.getCode());
    }
}

package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class ChatSessionAppServiceTest {

    @Autowired
    private ChatAppService chatAppService;

    @Test
    void sessionListReadAndMuteShouldWork() {
        ChatSessionJoinDTO joinA = new ChatSessionJoinDTO();
        joinA.setSessionId("session_mgmt_01");
        joinA.setUserId(20001L);
        chatAppService.joinSession(joinA);

        ChatSessionJoinDTO joinB = new ChatSessionJoinDTO();
        joinB.setSessionId("session_mgmt_01");
        joinB.setUserId(20002L);
        chatAppService.joinSession(joinB);

        ChatSendDTO sendDTO = new ChatSendDTO();
        sendDTO.setSessionId("session_mgmt_01");
        sendDTO.setSenderId(20001L);
        sendDTO.setContent("hello management");
        var saved = chatAppService.sendMessage(sendDTO);
        Assertions.assertNotNull(saved.getId());

        var sessionListB = chatAppService.querySessionList(20002L);
        Assertions.assertFalse(sessionListB.isEmpty());
        var sessionB = sessionListB.get(0);
        Assertions.assertTrue(sessionB.unreadCount() >= 1);

        chatAppService.markRead("session_mgmt_01", 20002L, null);
        var sessionAfterRead = chatAppService.querySessionList(20002L).get(0);
        Assertions.assertEquals(0, sessionAfterRead.unreadCount());

        chatAppService.setTopFlag("session_mgmt_01", 20002L, 1);
        chatAppService.setMuteFlag("session_mgmt_01", 20002L, 1);
        var sessionAfterUpdate = chatAppService.querySessionList(20002L).get(0);
        Assertions.assertEquals(1, sessionAfterUpdate.topFlag());
        Assertions.assertEquals(1, sessionAfterUpdate.muteFlag());

        chatAppService.deleteSessionView("session_mgmt_01", 20002L);
        Assertions.assertTrue(chatAppService.querySessionList(20002L).isEmpty());
    }
}

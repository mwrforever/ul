package com.universe.life.interfaces.ws;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWsController {

    private static final Logger log = LoggerFactory.getLogger(ChatWsController.class);

    private final SimpMessagingTemplate simpMessagingTemplate;
    private final ChatAppService chatAppService;

    public ChatWsController(SimpMessagingTemplate simpMessagingTemplate, ChatAppService chatAppService) {
        this.simpMessagingTemplate = simpMessagingTemplate;
        this.chatAppService = chatAppService;
    }

    @MessageMapping("/chat.send")
    public void send(@Payload ChatSendDTO chatSendDTO) {
        var saved = chatAppService.sendMessage(chatSendDTO);
        try {
            simpMessagingTemplate.convertAndSend("/topic/session." + chatSendDTO.getSessionId(), saved);
        } catch (Exception exception) {
            log.warn("chat ws notify failed, message already persisted. sessionId={}, messageId={}",
                    saved.getSessionId(), saved.getId(), exception);
        }
    }
}


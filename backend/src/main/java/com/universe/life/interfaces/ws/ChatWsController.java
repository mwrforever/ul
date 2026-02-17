package com.universe.life.interfaces.ws;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWsController {

    private final SimpMessagingTemplate simpMessagingTemplate;
    private final ChatAppService chatAppService;

    public ChatWsController(SimpMessagingTemplate simpMessagingTemplate, ChatAppService chatAppService) {
        this.simpMessagingTemplate = simpMessagingTemplate;
        this.chatAppService = chatAppService;
    }

    @MessageMapping("/chat.send")
    public void send(@Payload ChatSendDTO chatSendDTO) {
        var saved = chatAppService.sendMessage(chatSendDTO);
        simpMessagingTemplate.convertAndSend("/topic/session." + chatSendDTO.getSessionId(), saved);
    }
}

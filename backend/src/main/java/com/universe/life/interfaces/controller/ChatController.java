package com.universe.life.interfaces.controller;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.domain.entity.ChatSessionEntity;
import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatAppService chatAppService;

    @GetMapping("/session")
    public Result<List<ChatSessionEntity>> getSessions(@RequestAttribute Long userId) {
        return Result.success(chatAppService.getUserSessions(userId));
    }

    @GetMapping("/message/{sessionId}")
    public Result<List<ChatMessageEntity>> getMessages(
            @PathVariable Long sessionId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "50") Integer pageSize) {
        return Result.success(chatAppService.getMessages(sessionId, page, pageSize));
    }

    @PostMapping("/message")
    public Result<ChatMessageEntity> sendMessage(
            @RequestParam Long sessionId,
            @RequestParam String messageType,
            @RequestParam String content,
            @RequestAttribute Long userId) {
        return Result.success(chatAppService.sendMessage(sessionId, userId, messageType, content));
    }
}

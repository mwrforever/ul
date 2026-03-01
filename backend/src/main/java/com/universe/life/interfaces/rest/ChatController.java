package com.universe.life.interfaces.rest;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.interfaces.rest.support.LegacyApiDeprecationSupport;
import com.universe.life.interfaces.rest.dto.ChatReadDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatAppService chatAppService;

    public ChatController(ChatAppService chatAppService) {
        this.chatAppService = chatAppService;
    }

    @PostMapping("/send")
    public ApiResponseDTO<ChatMessageEntity> sendMessage(
            @Valid @RequestBody ChatSendDTO chatSendDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/send");
        return ApiResponseDTO.success(chatAppService.sendMessage(chatSendDTO));
    }

    @GetMapping("/history")
    public ApiResponseDTO<List<ChatMessageEntity>> queryHistory(
            @RequestParam String sessionId,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int pageSize,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/history");
        return ApiResponseDTO.success(chatAppService.queryMessageList(sessionId, pageNo, pageSize));
    }

    @PostMapping("/sessions/join")
    public ApiResponseDTO<String> joinSession(
            @Valid @RequestBody ChatSessionJoinDTO chatSessionJoinDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions/join");
        return ApiResponseDTO.success(chatAppService.joinSession(chatSessionJoinDTO));
    }

    @GetMapping("/sessions")
    public ApiResponseDTO<List<ChatSessionDTO>> querySessionList(
            @RequestParam Long userId,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions");
        return ApiResponseDTO.success(chatAppService.querySessionList(userId));
    }

    @PostMapping("/sessions/{sessionId}/read")
    public ApiResponseDTO<String> markRead(
            @PathVariable String sessionId,
            @Valid @RequestBody ChatReadDTO chatReadDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions/{sessionId}/read");
        return ApiResponseDTO.success(chatAppService.markRead(sessionId, chatReadDTO.getUserId(), chatReadDTO.getLastReadSeq()));
    }

    @PostMapping("/sessions/{sessionId}/top")
    public ApiResponseDTO<String> setTop(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            @RequestParam Integer topFlag,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions/{sessionId}/top");
        return ApiResponseDTO.success(chatAppService.setTopFlag(sessionId, userId, topFlag));
    }

    @PostMapping("/sessions/{sessionId}/mute")
    public ApiResponseDTO<String> setMute(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            @RequestParam Integer muteFlag,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions/{sessionId}/mute");
        return ApiResponseDTO.success(chatAppService.setMuteFlag(sessionId, userId, muteFlag));
    }

    @PostMapping("/sessions/{sessionId}/delete-view")
    public ApiResponseDTO<String> deleteSessionView(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/chat/sessions/{sessionId}/delete-view");
        return ApiResponseDTO.success(chatAppService.deleteSessionView(sessionId, userId));
    }
}


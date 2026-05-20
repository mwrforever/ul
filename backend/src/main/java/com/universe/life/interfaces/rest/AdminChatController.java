package com.universe.life.interfaces.rest;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.interfaces.rest.dto.ChatReadDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/chat")
public class AdminChatController {

    private final ChatAppService chatAppService;

    public AdminChatController(ChatAppService chatAppService) {
        this.chatAppService = chatAppService;
    }

    @PostMapping("/send")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<ChatMessageEntity> sendMessage(@Valid @RequestBody ChatSendDTO chatSendDTO) {
        return ApiResponseDTO.success(chatAppService.sendMessage(chatSendDTO));
    }

    @GetMapping("/history")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<List<ChatMessageEntity>> queryHistory(
            @RequestParam String sessionId,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int pageSize) {
        return ApiResponseDTO.success(chatAppService.queryMessageList(sessionId, pageNo, pageSize));
    }

    @PostMapping("/sessions/join")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> joinSession(@Valid @RequestBody ChatSessionJoinDTO chatSessionJoinDTO) {
        return ApiResponseDTO.success(chatAppService.joinSession(chatSessionJoinDTO));
    }

    @GetMapping("/sessions")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<List<ChatSessionDTO>> querySessionList(@RequestParam Long userId) {
        return ApiResponseDTO.success(chatAppService.querySessionList(userId));
    }

    @PostMapping("/sessions/{sessionId}/read")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> markRead(@PathVariable String sessionId, @Valid @RequestBody ChatReadDTO chatReadDTO) {
        return ApiResponseDTO.success(chatAppService.markRead(sessionId, chatReadDTO.getUserId(), chatReadDTO.getLastReadSeq()));
    }

    @PostMapping("/sessions/{sessionId}/top")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> setTop(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            @RequestParam Integer topFlag) {
        return ApiResponseDTO.success(chatAppService.setTopFlag(sessionId, userId, topFlag));
    }

    @PostMapping("/sessions/{sessionId}/mute")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> setMute(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            @RequestParam Integer muteFlag) {
        return ApiResponseDTO.success(chatAppService.setMuteFlag(sessionId, userId, muteFlag));
    }

    @PostMapping("/sessions/{sessionId}/delete-view")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> deleteSessionView(@PathVariable String sessionId, @RequestParam Long userId) {
        return ApiResponseDTO.success(chatAppService.deleteSessionView(sessionId, userId));
    }

    @PostMapping("/sessions/{sessionId}/rename")
    @PreAuthorize("@pms.hasPermission('CHAT_MANAGE')")
    public ApiResponseDTO<String> renameSession(
            @PathVariable String sessionId,
            @RequestParam Long userId,
            @RequestParam String customName) {
        return ApiResponseDTO.success(chatAppService.setCustomName(sessionId, userId, customName));
    }
}


package com.universe.life.interfaces.rest;

import com.universe.life.application.service.ChatAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.ChatMessageEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.ChatReadDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import com.universe.life.interfaces.rest.dto.app.AppChatJoinSessionDTO;
import com.universe.life.interfaces.rest.dto.app.AppChatReadDTO;
import com.universe.life.interfaces.rest.dto.app.AppChatSendDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/chat")
public class AppChatController {

    private final ChatAppService chatAppService;
    private final SecurityUserContext securityUserContext;

    public AppChatController(ChatAppService chatAppService, SecurityUserContext securityUserContext) {
        this.chatAppService = chatAppService;
        this.securityUserContext = securityUserContext;
    }

    @PostMapping("/send")
    public ApiResponseDTO<ChatMessageEntity> sendMessage(@Valid @RequestBody AppChatSendDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        ChatSendDTO dto = new ChatSendDTO();
        dto.setSessionId(request.getSessionId());
        dto.setSenderId(currentUserId);
        dto.setContent(request.getContent());
        dto.setLastSeq(request.getLastSeq());
        return ApiResponseDTO.success(chatAppService.sendMessage(dto));
    }

    @GetMapping("/history")
    public ApiResponseDTO<List<ChatMessageEntity>> queryHistory(
            @RequestParam String sessionId,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int pageSize) {
        return ApiResponseDTO.success(chatAppService.queryMessageList(sessionId, pageNo, pageSize));
    }

    @PostMapping("/sessions/join")
    public ApiResponseDTO<String> joinSession(@Valid @RequestBody AppChatJoinSessionDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        ChatSessionJoinDTO dto = new ChatSessionJoinDTO();
        dto.setSessionId(request.getSessionId());
        dto.setUserId(currentUserId);
        return ApiResponseDTO.success(chatAppService.joinSession(dto));
    }

    @GetMapping("/sessions")
    public ApiResponseDTO<List<ChatSessionDTO>> querySessionList() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(chatAppService.querySessionList(currentUserId));
    }

    @PostMapping("/sessions/{sessionId}/read")
    public ApiResponseDTO<String> markRead(@PathVariable String sessionId, @Valid @RequestBody AppChatReadDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        ChatReadDTO dto = new ChatReadDTO();
        dto.setUserId(currentUserId);
        dto.setLastReadSeq(request.getLastReadSeq());
        return ApiResponseDTO.success(chatAppService.markRead(sessionId, dto.getUserId(), dto.getLastReadSeq()));
    }

    @PostMapping("/sessions/{sessionId}/top")
    public ApiResponseDTO<String> setTop(@PathVariable String sessionId, @RequestParam Integer topFlag) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(chatAppService.setTopFlag(sessionId, currentUserId, topFlag));
    }

    @PostMapping("/sessions/{sessionId}/mute")
    public ApiResponseDTO<String> setMute(@PathVariable String sessionId, @RequestParam Integer muteFlag) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(chatAppService.setMuteFlag(sessionId, currentUserId, muteFlag));
    }

    @PostMapping("/sessions/{sessionId}/delete-view")
    public ApiResponseDTO<String> deleteSessionView(@PathVariable String sessionId) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(chatAppService.deleteSessionView(sessionId, currentUserId));
    }

    @PostMapping("/sessions/{sessionId}/rename")
    public ApiResponseDTO<String> renameSession(@PathVariable String sessionId, @RequestParam String customName) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(chatAppService.setCustomName(sessionId, currentUserId, customName));
    }
}


package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TaskAppService;
import com.universe.life.application.service.TradeAppService;
import com.universe.life.application.service.ChatAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import com.universe.life.interfaces.rest.dto.app.AppTaskApplyDTO;
import com.universe.life.interfaces.rest.dto.app.AppTaskPublishDTO;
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
@RequestMapping("/api/app/tasks")
public class AppTaskController {

    private final TaskAppService taskAppService;
    private final TradeAppService tradeAppService;
    private final ChatAppService chatAppService;
    private final SecurityUserContext securityUserContext;

    public AppTaskController(
            TaskAppService taskAppService,
            TradeAppService tradeAppService,
            ChatAppService chatAppService,
            SecurityUserContext securityUserContext) {
        this.taskAppService = taskAppService;
        this.tradeAppService = tradeAppService;
        this.chatAppService = chatAppService;
        this.securityUserContext = securityUserContext;
    }

    @PostMapping
    public ApiResponseDTO<Long> publishTask(@Valid @RequestBody AppTaskPublishDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        TaskPublishDTO dto = new TaskPublishDTO();
        dto.setPublisherUserId(currentUserId);
        dto.setTitle(request.getTitle());
        dto.setDescription(request.getDescription());
        dto.setCategory(request.getCategory());
        dto.setRewardAmount(request.getRewardAmount());
        dto.setDeadline(request.getDeadline());
        dto.setMaxApplyCount(request.getMaxApplyCount());
        return ApiResponseDTO.success(taskAppService.publishTask(dto));
    }

    @PostMapping("/apply")
    public ApiResponseDTO<Long> applyTask(@Valid @RequestBody AppTaskApplyDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        taskAppService.applyTask(request.getTaskId(), currentUserId);
        return ApiResponseDTO.success(tradeAppService.createOrderAfterApply(request.getTaskId(), currentUserId));
    }

    @GetMapping
    public ApiResponseDTO<List<TaskEntity>> queryTaskList(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String sortBy) {
        if ((category == null || category.isBlank())
                && (keyword == null || keyword.isBlank())
                && (sortBy == null || sortBy.isBlank())) {
            return ApiResponseDTO.success(taskAppService.queryTaskList());
        }
        return ApiResponseDTO.success(taskAppService.searchTaskList(category, keyword, sortBy));
    }

    @GetMapping("/recommend")
    public ApiResponseDTO<List<TaskEntity>> recommendTaskList(@RequestParam(defaultValue = "10") int limit) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(taskAppService.recommendTaskList(currentUserId, limit));
    }

    @GetMapping("/{taskId}")
    public ApiResponseDTO<TaskEntity> queryTaskDetail(@PathVariable Long taskId) {
        return ApiResponseDTO.success(taskAppService.queryTaskDetail(taskId));
    }

    @GetMapping("/{taskId}/orders")
    public ApiResponseDTO<List<OrderEntity>> queryTaskOrders(
            @PathVariable Long taskId,
            @RequestParam(required = false) String status) {
        Long currentUserId = securityUserContext.requireUserId();
        List<OrderEntity> orders = tradeAppService.queryTaskOrderList(taskId, currentUserId);
        if (status == null || status.isBlank()) {
            return ApiResponseDTO.success(orders);
        }
        String normalized = status.trim().toUpperCase();
        return ApiResponseDTO.success(orders.stream()
                .filter(order -> order.getStatus() != null && order.getStatus().name().equals(normalized))
                .toList());
    }

    @PostMapping("/{taskId}/cancel")
    public ApiResponseDTO<TaskEntity> cancelTask(@PathVariable Long taskId) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(taskAppService.cancelTaskByPublisher(taskId, currentUserId));
    }

    @PostMapping("/{taskId}/chat/session")
    public ApiResponseDTO<String> createTaskChatSession(@PathVariable Long taskId) {
        Long currentUserId = securityUserContext.requireUserId();
        TaskEntity taskEntity = taskAppService.queryTaskDetail(taskId);
        Long publisherUserId = taskEntity.getPublisherUserId();
        if (publisherUserId == null) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.TASK_PUBLISHER_MISSING);
        }
        if (currentUserId.equals(publisherUserId)) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.CANNOT_CHAT_OWN_TASK);
        }
        long minUserId = Math.min(currentUserId, publisherUserId);
        long maxUserId = Math.max(currentUserId, publisherUserId);
        // Keep session id length <= 64 for DB column universe_life_chat_session_view.session_id.
        String sessionId = "t" + taskId + "_" + minUserId + "_" + maxUserId;
        ChatSessionJoinDTO currentJoin = new ChatSessionJoinDTO();
        currentJoin.setSessionId(sessionId);
        currentJoin.setUserId(currentUserId);
        chatAppService.joinSession(currentJoin);
        if (!currentUserId.equals(publisherUserId)) {
            ChatSessionJoinDTO publisherJoin = new ChatSessionJoinDTO();
            publisherJoin.setSessionId(sessionId);
            publisherJoin.setUserId(publisherUserId);
            chatAppService.joinSession(publisherJoin);
        }
        return ApiResponseDTO.success(sessionId);
    }
}


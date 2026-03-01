package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TaskAppService;
import com.universe.life.application.service.TradeAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.interfaces.rest.dto.TaskApplyDTO;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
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
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskAppService taskAppService;
    private final TradeAppService tradeAppService;

    public TaskController(TaskAppService taskAppService, TradeAppService tradeAppService) {
        this.taskAppService = taskAppService;
        this.tradeAppService = tradeAppService;
    }

    @PostMapping
    @PreAuthorize("@pms.hasPermission('task:add')")
    public ApiResponseDTO<Long> publishTask(@Valid @RequestBody TaskPublishDTO taskPublishDTO) {
        return ApiResponseDTO.success(taskAppService.publishTask(taskPublishDTO));
    }

    @PostMapping("/{taskId}/approve")
    @PreAuthorize("@pms.hasPermission('task:audit')")
    public ApiResponseDTO<TaskEntity> approveTask(@PathVariable Long taskId) {
        return ApiResponseDTO.success(taskAppService.approveTask(taskId));
    }

    @PostMapping("/{taskId}/open")
    public ApiResponseDTO<TaskEntity> openRecruit(@PathVariable Long taskId) {
        return ApiResponseDTO.success(taskAppService.markTaskRecruiting(taskId));
    }

    @PostMapping("/apply")
    public ApiResponseDTO<Long> applyTask(@Valid @RequestBody TaskApplyDTO taskApplyDTO) {
        taskAppService.applyTask(taskApplyDTO.getTaskId(), taskApplyDTO.getWorkerUserId());
        return ApiResponseDTO.success(tradeAppService.createOrderAfterApply(taskApplyDTO.getTaskId(), taskApplyDTO.getWorkerUserId()));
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
    public ApiResponseDTO<List<TaskEntity>> recommendTaskList(
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "10") int limit) {
        return ApiResponseDTO.success(taskAppService.recommendTaskList(userId, limit));
    }
}


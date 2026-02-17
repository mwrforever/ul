package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TaskAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.TaskEntity;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/tasks/review")
public class AdminTaskReviewController {

    private final TaskAppService taskAppService;

    public AdminTaskReviewController(TaskAppService taskAppService) {
        this.taskAppService = taskAppService;
    }

    @GetMapping
    @PreAuthorize("@pms.hasPermission('TASK_REVIEW')")
    public ApiResponseDTO<List<TaskEntity>> list() {
        return ApiResponseDTO.success(taskAppService.queryTaskList());
    }

    @PostMapping("/{taskId}/approve")
    @PreAuthorize("@pms.hasPermission('TASK_REVIEW')")
    public ApiResponseDTO<TaskEntity> approve(@PathVariable Long taskId) {
        return ApiResponseDTO.success(taskAppService.approveTask(taskId));
    }

    @PostMapping("/{taskId}/open")
    @PreAuthorize("@pms.hasPermission('TASK_REVIEW')")
    public ApiResponseDTO<TaskEntity> open(@PathVariable Long taskId) {
        return ApiResponseDTO.success(taskAppService.markTaskRecruiting(taskId));
    }
}

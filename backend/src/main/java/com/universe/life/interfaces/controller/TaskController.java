package com.universe.life.interfaces.controller;

import com.universe.life.application.dto.TaskCreateDTO;
import com.universe.life.application.service.TaskAppService;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.interfaces.vo.Result;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task")
@RequiredArgsConstructor
public class TaskController {

    private final TaskAppService taskAppService;

    @PostMapping
    public Result<TaskEntity> create(@Valid @RequestBody TaskCreateDTO dto, @RequestAttribute Long userId) {
        return Result.success(taskAppService.createTask(dto, userId));
    }

    @GetMapping("/{id}")
    public Result<TaskEntity> getById(@PathVariable Long id) {
        taskAppService.updateViewCount(id);
        return Result.success(taskAppService.getTaskById(id));
    }

    @GetMapping("/list")
    public Result<List<TaskEntity>> list(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return Result.success(taskAppService.getTaskList(categoryId, status, keyword, page, pageSize));
    }

    @GetMapping("/audit/list")
    public Result<List<TaskEntity>> auditList() {
        return Result.success(taskAppService.getPendingAuditTasks());
    }

    @PostMapping("/{id}/audit")
    public Result<Void> audit(
            @PathVariable Long id,
            @RequestParam boolean approved,
            @RequestParam(required = false) String reason,
            @RequestAttribute Long userId) {
        taskAppService.auditTask(id, userId, approved, reason);
        return Result.success();
    }

    @PostMapping("/{id}/pay")
    public Result<Void> payDeposit(@PathVariable Long id, @RequestAttribute Long userId) {
        taskAppService.payDeposit(id, userId);
        return Result.success();
    }

    @PostMapping("/{id}/apply")
    public Result<Void> apply(@PathVariable Long id, @RequestAttribute Long userId) {
        taskAppService.applyTask(id, userId);
        return Result.success();
    }
}

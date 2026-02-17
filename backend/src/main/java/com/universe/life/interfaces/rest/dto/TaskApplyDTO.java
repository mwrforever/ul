package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotNull;

public class TaskApplyDTO {
    @NotNull
    private Long taskId;
    @NotNull
    private Long workerUserId;

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public Long getWorkerUserId() { return workerUserId; }
    public void setWorkerUserId(Long workerUserId) { this.workerUserId = workerUserId; }
}

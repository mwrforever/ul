package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotNull;

public class AppTaskApplyDTO {
    @NotNull
    private Long taskId;

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
}

package com.universe.life.domain.repository;

import com.universe.life.domain.entity.TaskEntity;
import java.util.List;
import java.util.Optional;

public interface TaskRepository {
    TaskEntity saveTask(TaskEntity taskEntity);
    Optional<TaskEntity> findById(Long id);
    List<TaskEntity> queryTasks();
}


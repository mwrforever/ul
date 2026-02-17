package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.repository.TaskRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class TaskRepositoryImpl implements TaskRepository {

    private final Map<Long, TaskEntity> taskStore = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public TaskEntity saveTask(TaskEntity taskEntity) {
        if (taskEntity.getId() == null) {
            taskEntity.setId(idGenerator.getAndIncrement());
        }
        taskStore.put(taskEntity.getId(), taskEntity);
        return taskEntity;
    }

    @Override
    public Optional<TaskEntity> findById(Long id) {
        return Optional.ofNullable(taskStore.get(id));
    }

    @Override
    public List<TaskEntity> queryTasks() {
        return new ArrayList<>(taskStore.values());
    }
}



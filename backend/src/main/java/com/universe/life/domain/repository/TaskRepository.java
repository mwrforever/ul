package com.universe.life.domain.repository;

import com.universe.life.domain.entity.TaskEntity;

import java.util.List;

public interface TaskRepository {

    TaskEntity save(TaskEntity taskEntity);

    TaskEntity update(TaskEntity taskEntity);

    void deleteById(Long id);

    TaskEntity findById(Long id);

    List<TaskEntity> findByPublisherId(Long publisherId);

    List<TaskEntity> findByCategoryId(Long categoryId);

    List<TaskEntity> findByStatus(String status);

    List<TaskEntity> findPendingAudit();

    List<TaskEntity> listPage(Integer page, Integer pageSize, Long categoryId, String status, String keyword);
}

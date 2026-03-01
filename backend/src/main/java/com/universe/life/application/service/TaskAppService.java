package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.enums.TaskStatus;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.interfaces.rest.dto.TaskPublishDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TaskAppService {

    private final TaskRepository taskRepository;
    private final OrderRepository orderRepository;

    public TaskAppService(TaskRepository taskRepository, OrderRepository orderRepository) {
        this.taskRepository = taskRepository;
        this.orderRepository = orderRepository;
    }

    public Long publishTask(TaskPublishDTO taskPublishDTO) {
        TaskEntity taskEntity = new TaskEntity();
        taskEntity.setPublisherUserId(taskPublishDTO.getPublisherUserId());
        taskEntity.setTitle(taskPublishDTO.getTitle());
        taskEntity.setDescription(taskPublishDTO.getDescription());
        taskEntity.setCategory(taskPublishDTO.getCategory());
        taskEntity.setRewardAmount(taskPublishDTO.getRewardAmount());
        taskEntity.setDepositAmount(taskPublishDTO.getRewardAmount().multiply(new BigDecimal("0.5")));
        taskEntity.setDeadline(taskPublishDTO.getDeadline());
        taskEntity.setMaxApplyCount(taskPublishDTO.getMaxApplyCount());
        taskEntity.setCurrentApplyCount(0);
        taskEntity.setStatus(TaskStatus.PENDING_AUDIT);
        taskEntity.setCreateTime(LocalDateTime.now());
        taskEntity.setUpdateTime(LocalDateTime.now());
        taskEntity.setDeleted(0);
        taskEntity.setVersion(0);
        return taskRepository.saveTask(taskEntity).getId();
    }

    public TaskEntity approveTask(Long taskId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
        taskEntity.setStatus(TaskStatus.RECRUITING);
        taskEntity.setUpdateTime(LocalDateTime.now());
        return taskRepository.saveTask(taskEntity);
    }

    public TaskEntity rejectTask(Long taskId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
        taskEntity.setStatus(TaskStatus.REJECTED);
        taskEntity.setUpdateTime(LocalDateTime.now());
        return taskRepository.saveTask(taskEntity);
    }

    public TaskEntity markTaskRecruiting(Long taskId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
        taskEntity.setStatus(TaskStatus.RECRUITING);
        taskEntity.setUpdateTime(LocalDateTime.now());
        return taskRepository.saveTask(taskEntity);
    }

    public TaskEntity cancelTaskByPublisher(Long taskId, Long publisherUserId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
        if (!publisherUserId.equals(taskEntity.getPublisherUserId())) {
            throw new BizException(403, ErrorMessageConstants.ORDER_PERMISSION_DENIED);
        }
        if (taskEntity.getStatus() != TaskStatus.RECRUITING) {
            throw new BizException(400, ErrorMessageConstants.TASK_STATUS_INVALID_FOR_CANCEL);
        }
        boolean hasAnyApply = !orderRepository.queryByTaskId(taskId).isEmpty();
        if (hasAnyApply || (taskEntity.getCurrentApplyCount() != null && taskEntity.getCurrentApplyCount() > 0)) {
            throw new BizException(400, ErrorMessageConstants.TASK_CANNOT_CANCEL_AFTER_APPLY);
        }
        taskEntity.setStatus(TaskStatus.CANCELED);
        taskEntity.setUpdateTime(LocalDateTime.now());
        return taskRepository.saveTask(taskEntity);
    }

    public TaskEntity applyTask(Long taskId, Long workerUserId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
        if (workerUserId != null && workerUserId.equals(taskEntity.getPublisherUserId())) {
            throw new BizException(400, ErrorMessageConstants.CANNOT_APPLY_OWN_TASK);
        }
        synchronized (taskEntity) {
            if (taskEntity.getDeadline().isBefore(LocalDateTime.now())) {
                throw new BizException(400, ErrorMessageConstants.TASK_ALREADY_EXPIRED);
            }
            if (TaskStatus.RECRUITING != taskEntity.getStatus()) {
                throw new BizException(400, ErrorMessageConstants.TASK_NOT_OPEN_FOR_APPLY);
            }
            taskEntity.setUpdateTime(LocalDateTime.now());
            taskRepository.saveTask(taskEntity);
        }
        return taskEntity;
    }

    public List<TaskEntity> queryTaskList() {
        return taskRepository.queryTasks();
    }

    public TaskEntity queryTaskDetail(Long taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.TASK_NOT_FOUND));
    }

    public List<TaskEntity> searchTaskList(String category, String keyword, String sortBy) {
        List<TaskEntity> source = taskRepository.queryTasks();
        List<TaskEntity> result = new ArrayList<>(source.size());
        for (TaskEntity item : source) {
            if (!matchCategory(item, category)) {
                continue;
            }
            if (!matchKeyword(item, keyword)) {
                continue;
            }
            result.add(item);
        }
        sortTasks(result, sortBy);
        return result;
    }

    public List<TaskEntity> recommendTaskList(Long userId, int limit) {
        int safeLimit = Math.max(limit, 1);
        List<TaskEntity> source = taskRepository.queryTasks();
        List<TaskEntity> result = new ArrayList<>(source.size());
        for (TaskEntity item : source) {
            if (item.getDeadline() != null && item.getDeadline().isBefore(LocalDateTime.now())) {
                continue;
            }
            if (TaskStatus.RECRUITING != item.getStatus() && TaskStatus.IN_PROGRESS != item.getStatus()) {
                continue;
            }
            if (userId != null && userId.equals(item.getPublisherUserId())) {
                continue;
            }
            result.add(item);
        }
        result.sort(Comparator
                .comparing(TaskEntity::getRewardAmount, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(TaskEntity::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())));
        if (result.size() <= safeLimit) {
            return result;
        }
        return result.subList(0, safeLimit);
    }

    private boolean matchCategory(TaskEntity item, String category) {
        if (category == null || category.isBlank()) {
            return true;
        }
        return category.equalsIgnoreCase(item.getCategory());
    }

    private boolean matchKeyword(TaskEntity item, String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return true;
        }
        String lower = keyword.toLowerCase();
        return (item.getTitle() != null && item.getTitle().toLowerCase().contains(lower))
                || (item.getDescription() != null && item.getDescription().toLowerCase().contains(lower));
    }

    private void sortTasks(List<TaskEntity> list, String sortBy) {
        if ("reward_desc".equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing(TaskEntity::getRewardAmount, Comparator.nullsLast(Comparator.reverseOrder())));
            return;
        }
        if ("deadline_asc".equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing(TaskEntity::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())));
            return;
        }
        list.sort(Comparator.comparing(TaskEntity::getCreateTime, Comparator.nullsLast(Comparator.reverseOrder())));
    }
}


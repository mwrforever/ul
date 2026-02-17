package com.universe.life.application.service;

import com.universe.life.application.dto.TaskCreateDTO;
import com.universe.life.domain.entity.TaskApplyEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.infrastructure.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskAppService {

    private static final BigDecimal DEPOSIT_RATE = new BigDecimal("0.5");

    private final TaskRepository taskRepository;

    @Transactional
    public TaskEntity createTask(TaskCreateDTO dto, Long publisherId) {
        TaskEntity taskEntity = new TaskEntity();
        taskEntity.setTitle(dto.getTitle());
        taskEntity.setDescription(dto.getDescription());
        taskEntity.setCategoryId(dto.getCategoryId());
        taskEntity.setPublisherId(publisherId);
        taskEntity.setRewardAmount(dto.getRewardAmount());
        taskEntity.setDepositAmount(dto.getRewardAmount().multiply(DEPOSIT_RATE));
        taskEntity.setDeadline(dto.getDeadline());
        taskEntity.setMaxAcceptors(dto.getMaxAcceptors());
        taskEntity.setCurrentAcceptors(0);
        taskEntity.setStatus("pending");
        taskEntity.setViewCount(0);

        taskEntity = taskRepository.save(taskEntity);
        log.info("用户 {} 创建任务: {}", publisherId, taskEntity.getId());
        return taskEntity;
    }

    public TaskEntity getTaskById(Long id) {
        TaskEntity taskEntity = taskRepository.findById(id);
        if (taskEntity == null) {
            throw new BusinessException(404, "任务不存在");
        }
        return taskEntity;
    }

    public List<TaskEntity> getTaskList(Long categoryId, String status, String keyword, Integer page, Integer pageSize) {
        return taskRepository.listPage(page, pageSize, categoryId, status, keyword);
    }

    public List<TaskEntity> getPendingAuditTasks() {
        return taskRepository.findPendingAudit();
    }

    @Transactional
    public void auditTask(Long taskId, Long auditorId, boolean approved, String reason) {
        TaskEntity taskEntity = getTaskById(taskId);
        
        if (!"pending".equals(taskEntity.getStatus())) {
            throw new BusinessException(400, "任务状态不正确");
        }

        if (approved) {
            taskEntity.setStatus("paid");
            taskEntity.setRejectReason(null);
        } else {
            taskEntity.setStatus("cancelled");
            taskEntity.setRejectReason(reason);
        }

        taskRepository.update(taskEntity);
        log.info("任务 {} 审核结果: {}, 审核人: {}", taskId, approved ? "通过" : "拒绝", auditorId);
    }

    @Transactional
    public void payDeposit(Long taskId, Long userId) {
        TaskEntity taskEntity = getTaskById(taskId);
        
        if (!taskEntity.getPublisherId().equals(userId)) {
            throw new BusinessException(403, "无权限操作");
        }

        if (!"paid".equals(taskEntity.getStatus())) {
            throw new BusinessException(400, "任务状态不正确");
        }

        taskEntity.setStatus("recruiting");
        taskRepository.update(taskEntity);
        log.info("任务 {} 保证金已支付", taskId);
    }

    @Transactional
    public TaskApplyEntity applyTask(Long taskId, Long applicantId) {
        TaskEntity taskEntity = getTaskById(taskId);

        if (taskEntity.getPublisherId().equals(applicantId)) {
            throw new BusinessException(400, "不能接取自己发布的任务");
        }

        if (!"recruiting".equals(taskEntity.getStatus())) {
            throw new BusinessException(400, "任务不在招募中");
        }

        if (taskEntity.getCurrentAcceptors() >= taskEntity.getMaxAcceptors()) {
            throw new BusinessException(400, "已达到最大接单人数");
        }

        if (taskEntity.getDeadline().isBefore(LocalDateTime.now())) {
            throw new BusinessException(400, "任务已截止");
        }

        log.info("用户 {} 申请接取任务 {}", applicantId, taskId);
        return null;
    }

    public void updateViewCount(Long taskId) {
        TaskEntity taskEntity = getTaskById(taskId);
        taskEntity.setViewCount(taskEntity.getViewCount() + 1);
        taskRepository.update(taskEntity);
    }
}

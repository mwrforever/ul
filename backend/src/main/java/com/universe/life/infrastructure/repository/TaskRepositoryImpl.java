package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.infrastructure.mapper.TaskMapper;
import com.universe.life.infrastructure.po.TaskPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class TaskRepositoryImpl implements TaskRepository {

    private final TaskMapper taskMapper;

    @Override
    public TaskEntity save(TaskEntity taskEntity) {
        TaskPO taskPO = convertToPO(taskEntity);
        taskMapper.insert(taskPO);
        return convertToEntity(taskPO);
    }

    @Override
    public TaskEntity update(TaskEntity taskEntity) {
        TaskPO taskPO = convertToPO(taskEntity);
        taskMapper.updateById(taskPO);
        return taskEntity;
    }

    @Override
    public void deleteById(Long id) {
        taskMapper.deleteById(id);
    }

    @Override
    public TaskEntity findById(Long id) {
        TaskPO taskPO = taskMapper.selectById(id);
        return convertToEntity(taskPO);
    }

    @Override
    public List<TaskEntity> findByPublisherId(Long publisherId) {
        List<TaskPO> list = taskMapper.selectList(
                new LambdaQueryWrapper<TaskPO>()
                        .eq(TaskPO::getPublisherId, publisherId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<TaskEntity> findByCategoryId(Long categoryId) {
        List<TaskPO> list = taskMapper.selectList(
                new LambdaQueryWrapper<TaskPO>()
                        .eq(TaskPO::getCategoryId, categoryId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<TaskEntity> findByStatus(String status) {
        List<TaskPO> list = taskMapper.selectList(
                new LambdaQueryWrapper<TaskPO>()
                        .eq(TaskPO::getStatus, status)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<TaskEntity> findPendingAudit() {
        List<TaskPO> list = taskMapper.selectList(
                new LambdaQueryWrapper<TaskPO>()
                        .eq(TaskPO::getStatus, "pending")
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<TaskEntity> listPage(Integer page, Integer pageSize, Long categoryId, String status, String keyword) {
        Page<TaskPO> taskPage = taskMapper.selectPage(
                new Page<>(page, pageSize),
                new LambdaQueryWrapper<TaskPO>()
                        .eq(categoryId != null, TaskPO::getCategoryId, categoryId)
                        .eq(status != null && !status.isEmpty(), TaskPO::getStatus, status)
                        .like(keyword != null && !keyword.isEmpty(), TaskPO::getTitle, keyword)
                        .orderByDesc(TaskPO::getCreateTime)
        );
        return taskPage.getRecords().stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    private TaskPO convertToPO(TaskEntity taskEntity) {
        TaskPO taskPO = new TaskPO();
        taskPO.setId(taskEntity.getId());
        taskPO.setTitle(taskEntity.getTitle());
        taskPO.setDescription(taskEntity.getDescription());
        taskPO.setCategoryId(taskEntity.getCategoryId());
        taskPO.setPublisherId(taskEntity.getPublisherId());
        taskPO.setRewardAmount(taskEntity.getRewardAmount());
        taskPO.setDepositAmount(taskEntity.getDepositAmount());
        taskPO.setDeadline(taskEntity.getDeadline());
        taskPO.setMaxAcceptors(taskEntity.getMaxAcceptors());
        taskPO.setCurrentAcceptors(taskEntity.getCurrentAcceptors());
        taskPO.setStatus(taskEntity.getStatus());
        taskPO.setRejectReason(taskEntity.getRejectReason());
        taskPO.setViewCount(taskEntity.getViewCount());
        return taskPO;
    }

    private TaskEntity convertToEntity(TaskPO taskPO) {
        if (taskPO == null) return null;
        TaskEntity taskEntity = new TaskEntity();
        taskEntity.setId(taskPO.getId());
        taskEntity.setTitle(taskPO.getTitle());
        taskEntity.setDescription(taskPO.getDescription());
        taskEntity.setCategoryId(taskPO.getCategoryId());
        taskEntity.setPublisherId(taskPO.getPublisherId());
        taskEntity.setRewardAmount(taskPO.getRewardAmount());
        taskEntity.setDepositAmount(taskPO.getDepositAmount());
        taskEntity.setDeadline(taskPO.getDeadline());
        taskEntity.setMaxAcceptors(taskPO.getMaxAcceptors());
        taskEntity.setCurrentAcceptors(taskPO.getCurrentAcceptors());
        taskEntity.setStatus(taskPO.getStatus());
        taskEntity.setRejectReason(taskPO.getRejectReason());
        taskEntity.setViewCount(taskPO.getViewCount());
        taskEntity.setCreateTime(taskPO.getCreateTime());
        taskEntity.setUpdateTime(taskPO.getUpdateTime());
        taskEntity.setDeleted(taskPO.getDeleted());
        taskEntity.setVersion(taskPO.getVersion());
        return taskEntity;
    }
}

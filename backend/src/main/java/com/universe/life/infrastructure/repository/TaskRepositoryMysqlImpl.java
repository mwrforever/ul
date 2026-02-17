package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.enums.TaskStatus;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.infrastructure.persistence.mapper.TaskMapper;
import com.universe.life.infrastructure.persistence.po.TaskPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class TaskRepositoryMysqlImpl implements TaskRepository {

    private final TaskMapper taskMapper;

    public TaskRepositoryMysqlImpl(TaskMapper taskMapper) {
        this.taskMapper = taskMapper;
    }

    @Override
    public TaskEntity saveTask(TaskEntity taskEntity) {
        TaskPO taskPO = toTaskPO(taskEntity);
        if (taskPO.getId() == null) {
            taskMapper.insert(taskPO);
            taskEntity.setId(taskPO.getId());
            return taskEntity;
        }
        taskMapper.updateById(taskPO);
        return taskEntity;
    }

    @Override
    public Optional<TaskEntity> findById(Long id) {
        return Optional.ofNullable(toTaskEntity(taskMapper.selectById(id)));
    }

    @Override
    public List<TaskEntity> queryTasks() {
        List<TaskPO> taskPOList = taskMapper.selectList(new LambdaQueryWrapper<>());
        List<TaskEntity> result = new ArrayList<>(taskPOList.size());
        for (TaskPO taskPO : taskPOList) {
            result.add(toTaskEntity(taskPO));
        }
        return result;
    }

    private TaskPO toTaskPO(TaskEntity taskEntity) {
        TaskPO taskPO = new TaskPO();
        taskPO.setId(taskEntity.getId());
        taskPO.setPublisherUserId(taskEntity.getPublisherUserId());
        taskPO.setTitle(taskEntity.getTitle());
        taskPO.setDescription(taskEntity.getDescription());
        taskPO.setCategory(taskEntity.getCategory());
        taskPO.setRewardAmount(taskEntity.getRewardAmount());
        taskPO.setDepositAmount(taskEntity.getDepositAmount());
        taskPO.setDeadline(taskEntity.getDeadline());
        taskPO.setMaxApplyCount(taskEntity.getMaxApplyCount());
        taskPO.setCurrentApplyCount(taskEntity.getCurrentApplyCount());
        taskPO.setStatus(taskEntity.getStatus() == null ? null : taskEntity.getStatus().ordinal());
        taskPO.setCreateTime(taskEntity.getCreateTime());
        taskPO.setUpdateTime(taskEntity.getUpdateTime());
        taskPO.setDeleted(taskEntity.getDeleted());
        taskPO.setVersion(taskEntity.getVersion());
        return taskPO;
    }

    private TaskEntity toTaskEntity(TaskPO taskPO) {
        if (taskPO == null) {
            return null;
        }
        TaskEntity taskEntity = new TaskEntity();
        taskEntity.setId(taskPO.getId());
        taskEntity.setPublisherUserId(taskPO.getPublisherUserId());
        taskEntity.setTitle(taskPO.getTitle());
        taskEntity.setDescription(taskPO.getDescription());
        taskEntity.setCategory(taskPO.getCategory());
        taskEntity.setRewardAmount(taskPO.getRewardAmount());
        taskEntity.setDepositAmount(taskPO.getDepositAmount());
        taskEntity.setDeadline(taskPO.getDeadline());
        taskEntity.setMaxApplyCount(taskPO.getMaxApplyCount());
        taskEntity.setCurrentApplyCount(taskPO.getCurrentApplyCount());
        taskEntity.setStatus(taskPO.getStatus() == null ? null : TaskStatus.values()[taskPO.getStatus()]);
        taskEntity.setCreateTime(taskPO.getCreateTime());
        taskEntity.setUpdateTime(taskPO.getUpdateTime());
        taskEntity.setDeleted(taskPO.getDeleted());
        taskEntity.setVersion(taskPO.getVersion());
        return taskEntity;
    }
}

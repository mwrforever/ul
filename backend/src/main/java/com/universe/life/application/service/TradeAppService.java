package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.enums.TaskStatus;
import com.universe.life.domain.repository.OrderExecutionRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.interfaces.rest.dto.OrderDeliverDTO;
import com.universe.life.interfaces.rest.dto.OrderProgressSubmitDTO;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TradeAppService {

    private final OrderRepository orderRepository;
    private final TaskRepository taskRepository;
    private final OrderExecutionRepository orderExecutionRepository;
    private final WaitPayTimeoutService waitPayTimeoutService;

    public TradeAppService(
            OrderRepository orderRepository,
            TaskRepository taskRepository,
            OrderExecutionRepository orderExecutionRepository,
            WaitPayTimeoutService waitPayTimeoutService) {
        this.orderRepository = orderRepository;
        this.taskRepository = taskRepository;
        this.orderExecutionRepository = orderExecutionRepository;
        this.waitPayTimeoutService = waitPayTimeoutService;
    }

    public Long createOrderAfterApply(Long taskId, Long workerUserId) {
        TaskEntity taskEntity = taskRepository.findById(taskId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        OrderEntity orderEntity = new OrderEntity();
        orderEntity.setTaskId(taskId);
        orderEntity.setPublisherUserId(taskEntity.getPublisherUserId());
        orderEntity.setWorkerUserId(workerUserId);
        orderEntity.setAmount(taskEntity.getRewardAmount());
        orderEntity.setStatus(OrderStatus.WAIT_APPROVAL);
        orderEntity.setApplyTime(LocalDateTime.now());
        orderEntity.setCreateTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        orderEntity.setDeleted(0);
        orderEntity.setVersion(0);
        return orderRepository.saveOrder(orderEntity).getId();
    }

    public OrderEntity approveOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        TaskEntity taskEntity = taskRepository.findById(orderEntity.getTaskId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        Integer currentApplyCount = taskEntity.getCurrentApplyCount() == null ? 0 : taskEntity.getCurrentApplyCount();
        Integer maxApplyCount = taskEntity.getMaxApplyCount() == null ? 0 : taskEntity.getMaxApplyCount();
        if (maxApplyCount > 0 && currentApplyCount >= maxApplyCount) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.TASK_FULL);
        }
        orderEntity.setStatus(OrderStatus.WAIT_PAY);
        orderEntity.setApproveTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        OrderEntity savedOrder = orderRepository.saveOrder(orderEntity);
        taskEntity.setCurrentApplyCount(currentApplyCount + 1);
        taskEntity.setStatus(TaskStatus.WAIT_PAY);
        taskEntity.setUpdateTime(LocalDateTime.now());
        taskRepository.saveTask(taskEntity);
        waitPayTimeoutService.schedule(taskEntity.getId());
        return savedOrder;
    }

    public OrderEntity rejectOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.REJECTED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity submitOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.WAIT_CONFIRM);
        orderEntity.setSubmitTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity confirmOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.WAIT_RECEIVE);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity backToInProgress(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.IN_PROGRESS);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity enterDisputing(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.DISPUTING);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity receiveMoney(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_RECEIVE != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.COMPLETED);
        orderEntity.setCompleteTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity abandonOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.ABANDONED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity cancelOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()
                && OrderStatus.WAIT_PAY != orderEntity.getStatus()
                && OrderStatus.IN_PROGRESS != orderEntity.getStatus()
                && OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()
                && OrderStatus.WAIT_RECEIVE != orderEntity.getStatus()
                && OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.CANCELED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        OrderEntity savedOrder = orderRepository.saveOrder(orderEntity);
        TaskEntity taskEntity = taskRepository.findById(savedOrder.getTaskId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        if (taskEntity.getStatus() == TaskStatus.WAIT_PAY) {
            waitPayTimeoutService.cancel(taskEntity.getId());
            taskEntity.setStatus(TaskStatus.RECRUITING);
            Integer currentApplyCount = taskEntity.getCurrentApplyCount() == null ? 0 : taskEntity.getCurrentApplyCount();
            taskEntity.setCurrentApplyCount(Math.max(0, currentApplyCount - 1));
            taskEntity.setUpdateTime(LocalDateTime.now());
            taskRepository.saveTask(taskEntity);
        } else if (taskEntity.getStatus() == TaskStatus.IN_PROGRESS || taskEntity.getStatus() == TaskStatus.WAIT_CONFIRM) {
            taskEntity.setStatus(TaskStatus.CANCELED);
            taskEntity.setUpdateTime(LocalDateTime.now());
            taskRepository.saveTask(taskEntity);
        }
        return savedOrder;
    }

    public OrderEntity resolveDisputeToReceive(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.WAIT_RECEIVE);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity resolveDisputeToCancel(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        orderEntity.setStatus(OrderStatus.CANCELED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public List<OrderEntity> queryOrderList(Long userId) {
        return orderRepository.queryByUserId(userId);
    }

    public List<OrderEntity> queryTaskOrderList(Long taskId, Long publisherUserId) {
        TaskEntity taskEntity = taskRepository.findById(taskId)
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        if (!publisherUserId.equals(taskEntity.getPublisherUserId())) {
            throw new BizException(403, com.universe.life.common.exception.ErrorMessageConstants.ORDER_PERMISSION_DENIED);
        }
        return orderRepository.queryByTaskId(taskId);
    }

    public OrderEntity queryOrderDetail(Long orderId) {
        return orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
    }

    public Long submitProgress(Long orderId, OrderProgressSubmitDTO orderProgressSubmitDTO) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (!orderProgressSubmitDTO.getWorkerUserId().equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, com.universe.life.common.exception.ErrorMessageConstants.ONLY_WORKER_CAN_SUBMIT_PROGRESS);
        }
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus() && OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID_FOR_PROGRESS);
        }
        OrderExecutionEntity executionEntity = new OrderExecutionEntity();
        executionEntity.setOrderId(orderId);
        executionEntity.setOperatorUserId(orderProgressSubmitDTO.getWorkerUserId());
        executionEntity.setExecutionType("PROGRESS");
        executionEntity.setContent(orderProgressSubmitDTO.getContent());
        executionEntity.setAttachmentUrl(null);
        executionEntity.setCreateTime(LocalDateTime.now());
        executionEntity.setUpdateTime(LocalDateTime.now());
        executionEntity.setDeleted(0);
        executionEntity.setVersion(0);
        return orderExecutionRepository.saveExecution(executionEntity).getId();
    }

    public OrderEntity deliverOrder(Long orderId, OrderDeliverDTO orderDeliverDTO) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (!orderDeliverDTO.getWorkerUserId().equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, com.universe.life.common.exception.ErrorMessageConstants.ONLY_WORKER_CAN_DELIVER_ORDER);
        }
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_STATUS_INVALID_FOR_DELIVERY);
        }
        OrderExecutionEntity executionEntity = new OrderExecutionEntity();
        executionEntity.setOrderId(orderId);
        executionEntity.setOperatorUserId(orderDeliverDTO.getWorkerUserId());
        executionEntity.setExecutionType("DELIVERY");
        executionEntity.setContent(orderDeliverDTO.getContent());
        executionEntity.setAttachmentUrl(orderDeliverDTO.getAttachmentUrl());
        executionEntity.setCreateTime(LocalDateTime.now());
        executionEntity.setUpdateTime(LocalDateTime.now());
        executionEntity.setDeleted(0);
        executionEntity.setVersion(0);
        orderExecutionRepository.saveExecution(executionEntity);
        return submitOrder(orderId);
    }

    public List<OrderExecutionEntity> queryOrderExecutionList(Long orderId) {
        return orderExecutionRepository.queryByOrderId(orderId);
    }

    public int processTimeoutOrders() {
        List<OrderEntity> orderList = orderRepository.queryAll();
        LocalDateTime now = LocalDateTime.now();
        int changed = 0;
        for (OrderEntity orderEntity : orderList) {
            OrderStatus before = orderEntity.getStatus();
            if (before == null) {
                continue;
            }
            if (OrderStatus.WAIT_APPROVAL == before
                    && orderEntity.getApplyTime() != null
                    && orderEntity.getApplyTime().isBefore(now.minusHours(24))) {
                orderEntity.setStatus(OrderStatus.CANCELED);
            } else if (OrderStatus.WAIT_CONFIRM == before
                    && orderEntity.getSubmitTime() != null
                    && orderEntity.getSubmitTime().isBefore(now.minusHours(48))) {
                orderEntity.setStatus(OrderStatus.DISPUTING);
            } else if (OrderStatus.DISPUTING == before
                    && orderEntity.getUpdateTime() != null
                    && orderEntity.getUpdateTime().isBefore(now.minusHours(72))) {
                orderEntity.setStatus(OrderStatus.CANCELED);
            }
            if (orderEntity.getStatus() != before) {
                orderEntity.setUpdateTime(now);
                orderRepository.saveOrder(orderEntity);
                changed++;
            }
        }
        return changed;
    }
}



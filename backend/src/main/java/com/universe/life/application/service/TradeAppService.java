package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.enums.OrderStatus;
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

    public TradeAppService(
            OrderRepository orderRepository,
            TaskRepository taskRepository,
            OrderExecutionRepository orderExecutionRepository) {
        this.orderRepository = orderRepository;
        this.taskRepository = taskRepository;
        this.orderExecutionRepository = orderExecutionRepository;
    }

    public Long createOrderAfterApply(Long taskId, Long workerUserId) {
        TaskEntity taskEntity = taskRepository.findById(taskId).orElseThrow(() -> new BizException(404, "task not found"));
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
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.IN_PROGRESS);
        orderEntity.setApproveTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity rejectOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.REJECTED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity submitOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.WAIT_CONFIRM);
        orderEntity.setSubmitTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity confirmOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.WAIT_RECEIVE);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity backToInProgress(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.IN_PROGRESS);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity enterDisputing(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.DISPUTING);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity receiveMoney(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_RECEIVE != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.COMPLETED);
        orderEntity.setCompleteTime(LocalDateTime.now());
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity abandonOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.ABANDONED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity cancelOrder(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_APPROVAL != orderEntity.getStatus()
                && OrderStatus.IN_PROGRESS != orderEntity.getStatus()
                && OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()
                && OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.CANCELED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity resolveDisputeToReceive(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.WAIT_RECEIVE);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public OrderEntity resolveDisputeToCancel(Long orderId) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.DISPUTING != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid");
        }
        orderEntity.setStatus(OrderStatus.CANCELED);
        orderEntity.setUpdateTime(LocalDateTime.now());
        return orderRepository.saveOrder(orderEntity);
    }

    public List<OrderEntity> queryOrderList(Long userId) {
        return orderRepository.queryByUserId(userId);
    }

    public OrderEntity queryOrderDetail(Long orderId) {
        return orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
    }

    public Long submitProgress(Long orderId, OrderProgressSubmitDTO orderProgressSubmitDTO) {
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (!orderProgressSubmitDTO.getWorkerUserId().equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, "only worker can submit progress");
        }
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus() && OrderStatus.WAIT_CONFIRM != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid for progress");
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
        OrderEntity orderEntity = orderRepository.findById(orderId).orElseThrow(() -> new BizException(404, "order not found"));
        if (!orderDeliverDTO.getWorkerUserId().equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, "only worker can deliver order");
        }
        if (OrderStatus.IN_PROGRESS != orderEntity.getStatus()) {
            throw new BizException(400, "order status invalid for delivery");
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

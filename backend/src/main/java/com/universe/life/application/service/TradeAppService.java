package com.universe.life.application.service;

import com.universe.life.domain.entity.ComplaintEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.repository.ComplaintRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.infrastructure.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TradeAppService {

    private final OrderRepository orderRepository;
    private final ComplaintRepository complaintRepository;

    @Transactional
    public OrderEntity createOrder(Long taskId, Long publisherId, Long acceptorId, Long amount) {
        OrderEntity order = new OrderEntity();
        order.setOrderNo("O" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6));
        order.setTaskId(taskId);
        order.setPublisherId(publisherId);
        order.setAcceptorId(acceptorId);
        order.setAmount(new java.math.BigDecimal(amount.toString()));
        order.setStatus("pending");
        order.setApplyTime(LocalDateTime.now());
        
        order = orderRepository.save(order);
        log.info("订单创建: {}", order.getId());
        return order;
    }

    public OrderEntity getOrderById(Long id) {
        OrderEntity order = orderRepository.findById(id);
        if (order == null) {
            throw new BusinessException(404, "订单不存在");
        }
        return order;
    }

    public List<OrderEntity> getMyOrders(Long userId) {
        List<OrderEntity> publisherOrders = orderRepository.findByPublisherId(userId);
        List<OrderEntity> acceptorOrders = orderRepository.findByAcceptorId(userId);
        publisherOrders.addAll(acceptorOrders);
        return publisherOrders;
    }

    @Transactional
    public void approveOrder(Long orderId, Long userId, boolean approved) {
        OrderEntity order = getOrderById(orderId);
        
        if (!order.getPublisherId().equals(userId)) {
            throw new BusinessException(403, "无权限操作");
        }

        if (!"pending".equals(order.getStatus())) {
            throw new BusinessException(400, "订单状态不正确");
        }

        if (approved) {
            order.setStatus("ongoing");
            order.setApproveTime(LocalDateTime.now());
        } else {
            order.setStatus("rejected");
        }
        
        orderRepository.update(order);
        log.info("订单 {} 审批结果: {}", orderId, approved ? "通过" : "拒绝");
    }

    @Transactional
    public void submitOrder(Long orderId, Long userId) {
        OrderEntity order = getOrderById(orderId);
        
        if (!order.getAcceptorId().equals(userId)) {
            throw new BusinessException(403, "无权限操作");
        }

        if (!"ongoing".equals(order.getStatus())) {
            throw new BusinessException(400, "订单状态不正确");
        }

        order.setStatus("confirming");
        order.setSubmitTime(LocalDateTime.now());
        orderRepository.update(order);
        log.info("订单 {} 已提交", orderId);
    }

    @Transactional
    public void confirmOrder(Long orderId, Long userId) {
        OrderEntity order = getOrderById(orderId);
        
        if (!order.getPublisherId().equals(userId)) {
            throw new BusinessException(403, "无权限操作");
        }

        if (!"confirming".equals(order.getStatus())) {
            throw new BusinessException(400, "订单状态不正确");
        }

        order.setStatus("completed");
        order.setConfirmTime(LocalDateTime.now());
        orderRepository.update(order);
        log.info("订单 {} 已确认完成", orderId);
    }

    @Transactional
    public ComplaintEntity createComplaint(Long orderId, Long complainantId, String type, String reason) {
        OrderEntity order = getOrderById(orderId);
        
        Long respondentId = order.getPublisherId().equals(complainantId) 
                ? order.getAcceptorId() 
                : order.getPublisherId();

        ComplaintEntity complaint = new ComplaintEntity();
        complaint.setOrderId(orderId);
        complaint.setComplainantId(complainantId);
        complaint.setRespondentId(respondentId);
        complaint.setComplaintType(type);
        complaint.setReason(reason);
        complaint.setStatus("pending");

        complaint = complaintRepository.save(complaint);
        
        order.setStatus("disputing");
        orderRepository.update(order);
        
        log.info("申诉创建: {}", complaint.getId());
        return complaint;
    }

    public List<ComplaintEntity> getPendingComplaints() {
        return complaintRepository.findPending();
    }

    @Transactional
    public void handleComplaint(Long complaintId, Long handlerId, String result, boolean supportComplainant) {
        ComplaintEntity complaint = complaintRepository.findById(complaintId);
        if (complaint == null) {
            throw new BusinessException(404, "申诉不存在");
        }

        complaint.setStatus("completed");
        complaint.setResult(result);
        complaint.setResultTime(LocalDateTime.now());
        complaintRepository.update(complaint);

        OrderEntity order = orderRepository.findById(complaint.getOrderId());
        if (supportComplainant) {
            order.setStatus("completed");
        } else {
            order.setStatus("ongoing");
        }
        orderRepository.update(order);

        log.info("申诉 {} 处理完成", complaintId);
    }
}

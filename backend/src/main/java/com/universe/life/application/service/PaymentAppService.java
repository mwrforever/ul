package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PaymentAppService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    public PaymentAppService(PaymentRepository paymentRepository, OrderRepository orderRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
    }

    public Long createPayment(PayDTO payDTO) {
        OrderEntity orderEntity = orderRepository.findById(payDTO.getOrderId())
                .orElseThrow(() -> new BizException(404, "order not found"));
        if (OrderStatus.WAIT_RECEIVE != orderEntity.getStatus()) {
            throw new BizException(400, "order not ready for payment");
        }
        PaymentRecordEntity paymentRecordEntity = new PaymentRecordEntity();
        paymentRecordEntity.setUserId(payDTO.getUserId());
        paymentRecordEntity.setOrderId(payDTO.getOrderId());
        paymentRecordEntity.setPaymentType(payDTO.getPaymentType());
        paymentRecordEntity.setBizType("DEPOSIT_OR_BALANCE");
        paymentRecordEntity.setAmount(payDTO.getAmount());
        paymentRecordEntity.setStatus("PROCESSING");
        paymentRecordEntity.setCreateTime(LocalDateTime.now());
        paymentRecordEntity.setUpdateTime(LocalDateTime.now());
        paymentRecordEntity.setDeleted(0);
        paymentRecordEntity.setVersion(0);
        return paymentRepository.savePaymentRecord(paymentRecordEntity).getId();
    }

    public PaymentRecordEntity handlePaymentCallback(PaymentCallbackDTO paymentCallbackDTO) {
        PaymentRecordEntity paymentRecordEntity = paymentRepository.findById(paymentCallbackDTO.getPaymentId())
                .orElseThrow(() -> new BizException(404, "payment not found"));
        String callbackStatus = paymentCallbackDTO.getPaymentStatus().toUpperCase();
        if (!"SUCCESS".equals(callbackStatus) && !"FAILED".equals(callbackStatus)) {
            throw new BizException(400, "payment status invalid");
        }
        paymentRecordEntity.setStatus(callbackStatus);
        paymentRecordEntity.setUpdateTime(LocalDateTime.now());
        paymentRepository.savePaymentRecord(paymentRecordEntity);

        OrderEntity orderEntity = orderRepository.findById(paymentRecordEntity.getOrderId())
                .orElseThrow(() -> new BizException(404, "order not found"));
        if ("SUCCESS".equals(callbackStatus) && OrderStatus.WAIT_RECEIVE == orderEntity.getStatus()) {
            orderEntity.setStatus(OrderStatus.COMPLETED);
            orderEntity.setCompleteTime(LocalDateTime.now());
            orderEntity.setUpdateTime(LocalDateTime.now());
            orderRepository.saveOrder(orderEntity);
        }
        return paymentRecordEntity;
    }

    public List<PaymentRecordEntity> queryPaymentList(Long userId) {
        return paymentRepository.queryByUserId(userId);
    }

    public List<PaymentRecordEntity> queryFundFlowList(
            Long userId, String bizType, String status, LocalDate startDate, LocalDate endDate) {
        List<PaymentRecordEntity> source = paymentRepository.queryByUserId(userId);
        List<PaymentRecordEntity> result = new ArrayList<>(source.size());
        for (PaymentRecordEntity item : source) {
            if (bizType != null && !bizType.isBlank() && !bizType.equals(item.getBizType())) {
                continue;
            }
            if (status != null && !status.isBlank() && !status.equals(item.getStatus())) {
                continue;
            }
            if (!matchDate(item.getCreateTime(), startDate, endDate)) {
                continue;
            }
            result.add(item);
        }
        return result;
    }

    public String exportFundFlowCsv(
            Long userId, String bizType, String status, LocalDate startDate, LocalDate endDate) {
        List<PaymentRecordEntity> flowList = queryFundFlowList(userId, bizType, status, startDate, endDate);
        StringBuilder builder = new StringBuilder(256);
        builder.append("id,userId,orderId,paymentType,bizType,amount,status,createTime\n");
        for (PaymentRecordEntity item : flowList) {
            builder.append(item.getId()).append(",")
                    .append(item.getUserId()).append(",")
                    .append(item.getOrderId()).append(",")
                    .append(escapeCsv(item.getPaymentType())).append(",")
                    .append(escapeCsv(item.getBizType())).append(",")
                    .append(item.getAmount()).append(",")
                    .append(escapeCsv(item.getStatus())).append(",")
                    .append(item.getCreateTime()).append("\n");
        }
        return builder.toString();
    }

    private boolean matchDate(LocalDateTime createTime, LocalDate startDate, LocalDate endDate) {
        if (createTime == null) {
            return false;
        }
        LocalDate value = createTime.toLocalDate();
        if (startDate != null && value.isBefore(startDate)) {
            return false;
        }
        if (endDate != null && value.isAfter(endDate)) {
            return false;
        }
        return true;
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}

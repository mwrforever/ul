package com.universe.life.application.service;

import com.universe.life.application.payment.PaymentChannelGatewayRouter;
import com.universe.life.application.payment.PaymentChannelRequest;
import com.universe.life.application.payment.PaymentChannelResult;
import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.enums.TaskStatus;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.interfaces.rest.dto.PaymentCheckoutResultDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PaymentAppService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final TaskRepository taskRepository;
    private final WaitPayTimeoutService waitPayTimeoutService;
    private final PaymentChannelGatewayRouter paymentChannelGatewayRouter;
    private final UserAppService userAppService;

    public PaymentAppService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            TaskRepository taskRepository,
            WaitPayTimeoutService waitPayTimeoutService,
            PaymentChannelGatewayRouter paymentChannelGatewayRouter,
            UserAppService userAppService) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.taskRepository = taskRepository;
        this.waitPayTimeoutService = waitPayTimeoutService;
        this.paymentChannelGatewayRouter = paymentChannelGatewayRouter;
        this.userAppService = userAppService;
    }

    public Long createPayment(PayDTO payDTO) {
        return createPaymentCheckout(payDTO).paymentId();
    }

    public PaymentCheckoutResultDTO createPaymentCheckout(PayDTO payDTO) {
        BigDecimal amount = resolveAmount(payDTO.getAmount(), payDTO.getAmountFen());
        OrderEntity orderEntity = orderRepository.findById(payDTO.getOrderId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        TaskEntity taskEntity = taskRepository.findById(orderEntity.getTaskId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        boolean canPayFinal = OrderStatus.WAIT_RECEIVE == orderEntity.getStatus();
        boolean canPayDeposit = OrderStatus.WAIT_PAY == orderEntity.getStatus() && TaskStatus.WAIT_PAY == taskEntity.getStatus();
        if (!canPayFinal && !canPayDeposit) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_READY_FOR_PAYMENT);
        }
        BigDecimal expectedAmount = canPayDeposit ? taskEntity.getDepositAmount() : orderEntity.getAmount();
        if (expectedAmount == null || amount.compareTo(expectedAmount) != 0) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_AMOUNT_MISMATCH);
        }
        boolean balancePayment = "BALANCE".equalsIgnoreCase(payDTO.getPaymentType());
        if (balancePayment) {
            userAppService.verifyPayPassword(payDTO.getUserId(), payDTO.getPayPassword());
            userAppService.debitBalance(payDTO.getUserId(), amount);
        }
        PaymentRecordEntity paymentRecordEntity = new PaymentRecordEntity();
        paymentRecordEntity.setUserId(payDTO.getUserId());
        paymentRecordEntity.setOrderId(payDTO.getOrderId());
        paymentRecordEntity.setPaymentType(payDTO.getPaymentType());
        paymentRecordEntity.setBizType("DEPOSIT_OR_BALANCE");
        paymentRecordEntity.setAmount(amount);
        paymentRecordEntity.setStatus(balancePayment ? "SUCCESS" : "PROCESSING");
        paymentRecordEntity.setCreateTime(LocalDateTime.now());
        paymentRecordEntity.setUpdateTime(LocalDateTime.now());
        paymentRecordEntity.setDeleted(0);
        paymentRecordEntity.setVersion(0);
        PaymentRecordEntity savedRecord = paymentRepository.savePaymentRecord(paymentRecordEntity);
        if (balancePayment) {
            applySuccessSideEffects(savedRecord);
            return new PaymentCheckoutResultDTO(
                    savedRecord.getId(),
                    "SUCCESS",
                    "BALANCE",
                    "BALANCE-" + savedRecord.getId(),
                    "",
                    "balance_paid");
        }

        return createChannelAndBuildCheckout(savedRecord);
    }

    public PaymentCheckoutResultDTO createWalletRecharge(Long userId, String paymentType, BigDecimal amount, Long amountFen) {
        amount = resolveAmount(amount, amountFen);
        validateAmount(amount);
        PaymentRecordEntity savedRecord = new PaymentRecordEntity();
        savedRecord.setUserId(userId);
        savedRecord.setOrderId(0L);
        savedRecord.setPaymentType(paymentType);
        savedRecord.setBizType("WALLET_RECHARGE");
        savedRecord.setAmount(amount);
        savedRecord.setStatus("PROCESSING");
        savedRecord.setCreateTime(LocalDateTime.now());
        savedRecord.setUpdateTime(LocalDateTime.now());
        savedRecord.setDeleted(0);
        savedRecord.setVersion(0);
        savedRecord = paymentRepository.savePaymentRecord(savedRecord);
        return createChannelAndBuildCheckout(savedRecord);
    }

    public Long createWalletWithdraw(Long userId, BigDecimal amount, Long amountFen, String accountNo) {
        amount = resolveAmount(amount, amountFen);
        validateAmount(amount);
        if (accountNo == null || accountNo.isBlank()) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.WITHDRAW_ACCOUNT_REQUIRED);
        }
        userAppService.debitBalance(userId, amount);
        PaymentRecordEntity savedRecord = new PaymentRecordEntity();
        savedRecord.setUserId(userId);
        savedRecord.setOrderId(0L);
        savedRecord.setPaymentType("BANK");
        savedRecord.setBizType("WALLET_WITHDRAW");
        savedRecord.setAmount(amount);
        savedRecord.setStatus("SUCCESS");
        savedRecord.setCreateTime(LocalDateTime.now());
        savedRecord.setUpdateTime(LocalDateTime.now());
        savedRecord.setDeleted(0);
        savedRecord.setVersion(0);
        paymentRepository.savePaymentRecord(savedRecord);
        return savedRecord.getId();
    }

    public PaymentRecordEntity handlePaymentCallback(PaymentCallbackDTO paymentCallbackDTO) {
        PaymentRecordEntity paymentRecordEntity = paymentRepository.findById(paymentCallbackDTO.getPaymentId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_NOT_FOUND));
        String callbackStatus = paymentCallbackDTO.getPaymentStatus().toUpperCase();
        if (!"SUCCESS".equals(callbackStatus) && !"FAILED".equals(callbackStatus)) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_STATUS_INVALID);
        }
        String previousStatus = paymentRecordEntity.getStatus() == null
                ? ""
                : paymentRecordEntity.getStatus().toUpperCase();
        paymentRecordEntity.setStatus(callbackStatus);
        paymentRecordEntity.setUpdateTime(LocalDateTime.now());
        paymentRepository.savePaymentRecord(paymentRecordEntity);

        boolean firstSuccess = "SUCCESS".equals(callbackStatus) && !"SUCCESS".equals(previousStatus);
        if (firstSuccess) {
            applySuccessSideEffects(paymentRecordEntity);
        }
        return paymentRecordEntity;
    }

    public List<PaymentRecordEntity> queryPaymentList(Long userId) {
        return queryPaymentList(userId, null);
    }

    public List<PaymentRecordEntity> queryPaymentList(Long userId, Long orderId) {
        List<PaymentRecordEntity> source = paymentRepository.queryByUserId(userId);
        if (orderId == null) {
            return source;
        }
        List<PaymentRecordEntity> result = new ArrayList<>(source.size());
        for (PaymentRecordEntity item : source) {
            if (item.getOrderId() != null && item.getOrderId().equals(orderId)) {
                result.add(item);
            }
        }
        return result;
    }

    public List<PaymentRecordEntity> queryFundFlowList(
            Long userId, String bizType, String status, LocalDate startDate, LocalDate endDate) {
        return queryFundFlowList(userId, null, bizType, status, startDate, endDate);
    }

    public List<PaymentRecordEntity> queryFundFlowList(
            Long userId, Long orderId, String bizType, String status, LocalDate startDate, LocalDate endDate) {
        List<PaymentRecordEntity> source = paymentRepository.queryByUserId(userId);
        List<PaymentRecordEntity> result = new ArrayList<>(source.size());
        for (PaymentRecordEntity item : source) {
            if (orderId != null && (item.getOrderId() == null || !orderId.equals(item.getOrderId()))) {
                continue;
            }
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
        List<PaymentRecordEntity> flowList = queryFundFlowList(userId, null, bizType, status, startDate, endDate);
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

    public String exportFundFlowCsv(
            Long userId, Long orderId, String bizType, String status, LocalDate startDate, LocalDate endDate) {
        List<PaymentRecordEntity> flowList = queryFundFlowList(userId, orderId, bizType, status, startDate, endDate);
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

    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AMOUNT_INVALID);
        }
    }

    private BigDecimal resolveAmount(BigDecimal amount, Long amountFen) {
        if (amountFen != null) {
            if (amountFen <= 0) {
                throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AMOUNT_INVALID);
            }
            return BigDecimal.valueOf(amountFen).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }
        if (amount == null) {
            throw new BizException(400, com.universe.life.common.exception.ErrorMessageConstants.AMOUNT_INVALID);
        }
        return amount;
    }

    private PaymentCheckoutResultDTO createChannelAndBuildCheckout(PaymentRecordEntity savedRecord) {
        try {
            PaymentChannelRequest request = new PaymentChannelRequest(
                    savedRecord.getPaymentType(),
                    savedRecord.getId(),
                    savedRecord.getUserId(),
                    savedRecord.getOrderId(),
                    savedRecord.getAmount(),
                    savedRecord.getAmount().multiply(BigDecimal.valueOf(100))
                            .setScale(0, RoundingMode.HALF_UP)
                            .longValue(),
                    "UL" + savedRecord.getId(),
                    "UniverseLife order #" + savedRecord.getOrderId());
            PaymentChannelResult channelResult = paymentChannelGatewayRouter.createOrder(request);
            return new PaymentCheckoutResultDTO(
                    savedRecord.getId(),
                    savedRecord.getStatus(),
                    channelResult.channelType(),
                    channelResult.channelOrderNo(),
                    channelResult.channelPayUrl(),
                    channelResult.channelRawResponse());
        } catch (BizException ex) {
            savedRecord.setStatus("FAILED");
            savedRecord.setUpdateTime(LocalDateTime.now());
            paymentRepository.savePaymentRecord(savedRecord);
            throw ex;
        } catch (Exception ex) {
            savedRecord.setStatus("FAILED");
            savedRecord.setUpdateTime(LocalDateTime.now());
            paymentRepository.savePaymentRecord(savedRecord);
            throw new BizException(500, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_CHANNEL_CREATE_FAILED);
        }
    }

    private void applySuccessSideEffects(PaymentRecordEntity paymentRecordEntity) {
        if ("WALLET_RECHARGE".equalsIgnoreCase(paymentRecordEntity.getBizType())) {
            userAppService.creditBalance(paymentRecordEntity.getUserId(), paymentRecordEntity.getAmount());
            return;
        }
        if (paymentRecordEntity.getOrderId() == null || paymentRecordEntity.getOrderId() <= 0) {
            return;
        }
        OrderEntity orderEntity = orderRepository.findById(paymentRecordEntity.getOrderId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.ORDER_NOT_FOUND));
        if (OrderStatus.WAIT_PAY == orderEntity.getStatus()) {
            orderEntity.setStatus(OrderStatus.IN_PROGRESS);
            orderEntity.setUpdateTime(LocalDateTime.now());
            orderRepository.saveOrder(orderEntity);
        }
        if (OrderStatus.WAIT_RECEIVE == orderEntity.getStatus()) {
            orderEntity.setStatus(OrderStatus.COMPLETED);
            orderEntity.setCompleteTime(LocalDateTime.now());
            orderEntity.setUpdateTime(LocalDateTime.now());
            orderRepository.saveOrder(orderEntity);
        }
        TaskEntity taskEntity = taskRepository.findById(orderEntity.getTaskId())
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.TASK_NOT_FOUND));
        if (TaskStatus.WAIT_PAY == taskEntity.getStatus()) {
            taskEntity.setStatus(TaskStatus.IN_PROGRESS);
            taskEntity.setUpdateTime(LocalDateTime.now());
            taskRepository.saveTask(taskEntity);
            waitPayTimeoutService.cancel(taskEntity.getId());
        }
    }
}




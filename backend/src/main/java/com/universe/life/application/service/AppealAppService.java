package com.universe.life.application.service;

import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.common.exception.BizException;
import com.universe.life.common.exception.ErrorMessageConstants;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.enums.AppealStatus;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.repository.AppealRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.interfaces.rest.dto.AppealContinueDTO;
import com.universe.life.interfaces.rest.dto.AppealMediationDTO;
import com.universe.life.interfaces.rest.dto.AppealProcessDTO;
import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
import com.universe.life.interfaces.rest.dto.AppealTransferDTO;
import com.universe.life.interfaces.rest.dto.ChatSendDTO;
import com.universe.life.interfaces.rest.dto.ChatSessionJoinDTO;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class AppealAppService {
    private static final Set<OrderStatus> USER_APPEAL_ALLOWED_STATUS = EnumSet.of(
            OrderStatus.WAIT_PAY,
            OrderStatus.IN_PROGRESS,
            OrderStatus.WAIT_CONFIRM,
            OrderStatus.WAIT_RECEIVE,
            OrderStatus.DISPUTING,
            OrderStatus.COMPLETED,
            OrderStatus.CANCELED,
            OrderStatus.ABANDONED);

    private final AppealRepository appealRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ChatAppService chatAppService;

    public AppealAppService(
            AppealRepository appealRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            ChatAppService chatAppService) {
        this.appealRepository = appealRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.chatAppService = chatAppService;
    }

    public Long submitAppeal(AppealSubmitDTO appealSubmitDTO) {
        OrderEntity orderEntity = orderRepository.findById(appealSubmitDTO.getOrderId())
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.ORDER_NOT_FOUND));
        Long userId = appealSubmitDTO.getUserId();
        if (!userId.equals(orderEntity.getPublisherUserId()) && !userId.equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, ErrorMessageConstants.APPEAL_PERMISSION_DENIED);
        }
        if (!USER_APPEAL_ALLOWED_STATUS.contains(orderEntity.getStatus())) {
            throw new BizException(400, ErrorMessageConstants.ORDER_STATUS_INVALID);
        }
        // 检查该订单是否已有未完成的申诉
        List<AppealEntity> existingAppeals = appealRepository.queryByOrderId(orderEntity.getId());
        for (AppealEntity existing : existingAppeals) {
            if (existing.getStatus() != AppealStatus.COMPLETED) {
                throw new BizException(400, ErrorMessageConstants.APPEAL_ALREADY_EXISTS_NOT_COMPLETED);
            }
        }
        AppealEntity appealEntity = new AppealEntity();
        appealEntity.setOrderId(appealSubmitDTO.getOrderId());
        appealEntity.setApplicantUserId(userId);
        appealEntity.setAppealType(appealSubmitDTO.getAppealType());
        appealEntity.setReason(appealSubmitDTO.getReason());
        appealEntity.setEvidenceUrls(joinEvidenceUrls(appealSubmitDTO.getEvidenceUrls()));
        appealEntity.setStatus(AppealStatus.WAIT_PROCESSING);
        appealEntity.setCreateTime(LocalDateTime.now());
        appealEntity.setUpdateTime(LocalDateTime.now());
        appealEntity.setDeleted(0);
        appealEntity.setVersion(0);
        return appealRepository.saveAppeal(appealEntity).getId();
    }

    public AppealEntity processAppeal(Long appealId, AppealProcessDTO appealProcessDTO) {
        AppealEntity appealEntity = requireAppeal(appealId);
        if (AppealStatus.WAIT_PROCESSING != appealEntity.getStatus()) {
            throw new BizException(400, ErrorMessageConstants.APPEAL_STATUS_DOES_NOT_ALLOW_PROCESSING);
        }
        String result = normalizeResult(appealProcessDTO.getProcessResult());
        LocalDateTime now = LocalDateTime.now();

        if ("REJECT".equals(result) || "REJECTED".equals(result)) {
            appealEntity.setStatus(AppealStatus.COMPLETED);
            appealEntity.setProcessResult(result);
            appealEntity.setProcessNote(appealProcessDTO.getProcessNote());
            appealEntity.setAssignedStaffUserId(appealProcessDTO.getStaffUserId());
            appealEntity.setUpdateTime(now);
            return appealRepository.saveAppeal(appealEntity);
        }

        if (!"SUPPORT".equals(result) && !"ACCEPT".equals(result)) {
            throw new BizException(400, ErrorMessageConstants.UNSUPPORTED_PROCESS_RESULT);
        }

        OrderEntity orderEntity = requireOrder(appealEntity.getOrderId());
        if (appealEntity.getRequirementAmount() == null) {
            appealEntity.setRequirementAmount(orderEntity.getAmount());
        }
        orderEntity.setStatus(OrderStatus.DISPUTING);
        orderEntity.setUpdateTime(now);
        orderRepository.saveOrder(orderEntity);

        appealEntity.setAssignedStaffUserId(appealProcessDTO.getStaffUserId());
        appealEntity.setStatus(AppealStatus.PROCESSING);
        appealEntity.setProcessResult("ACCEPTED");
        appealEntity.setProcessNote(appealProcessDTO.getProcessNote());
        appealEntity.setUpdateTime(now);
        AppealEntity saved = appealRepository.saveAppeal(appealEntity);

        createAppealPrivateSessions(saved, orderEntity, appealProcessDTO.getStaffUserId(), "申诉已进入客服协调阶段，请在会话中沟通处理。");
        return saved;
    }

    public AppealEntity mediateAppeal(Long appealId, AppealMediationDTO mediationDTO) {
        AppealEntity appealEntity = requireAppeal(appealId);
        if (AppealStatus.PROCESSING != appealEntity.getStatus()) {
            throw new BizException(400, ErrorMessageConstants.APPEAL_NOT_IN_PROCESSING_STATUS);
        }
        if (appealEntity.getAssignedStaffUserId() == null
                || !appealEntity.getAssignedStaffUserId().equals(mediationDTO.getStaffUserId())) {
            throw new BizException(403, ErrorMessageConstants.STAFF_NOT_ASSIGNED_TO_APPEAL);
        }

        OrderEntity orderEntity = requireOrder(appealEntity.getOrderId());
        BigDecimal requirementAmount = appealEntity.getRequirementAmount() == null ? orderEntity.getAmount() : appealEntity.getRequirementAmount();
        BigDecimal actualPaidAmount = resolveActualPaidAmount(mediationDTO);
        BigDecimal deltaAmount = actualPaidAmount.subtract(requirementAmount);

        orderEntity.setAmount(actualPaidAmount);
        if (deltaAmount.compareTo(BigDecimal.ZERO) > 0) {
            createAppealPaymentRecord(
                    orderEntity.getPublisherUserId(),
                    orderEntity.getId(),
                    deltaAmount,
                    "APPEAL_SUPPLEMENT",
                    "PENDING");
            orderEntity.setStatus(OrderStatus.WAIT_RECEIVE);
        } else {
            if (deltaAmount.compareTo(BigDecimal.ZERO) < 0) {
                createAppealPaymentRecord(
                        orderEntity.getPublisherUserId(),
                        orderEntity.getId(),
                        deltaAmount.abs(),
                        "APPEAL_REFUND",
                        "REFUND_PENDING");
            }
            orderEntity.setStatus(OrderStatus.COMPLETED);
            orderEntity.setCompleteTime(LocalDateTime.now());
        }
        orderEntity.setUpdateTime(LocalDateTime.now());
        orderRepository.saveOrder(orderEntity);

        appealEntity.setRequirementAmount(requirementAmount);
        appealEntity.setActualPaidAmount(actualPaidAmount);
        appealEntity.setProcessResult("MEDIATED");
        appealEntity.setProcessNote(mediationDTO.getProcessNote());
        appealEntity.setStatus(AppealStatus.COMPLETED);
        appealEntity.setUpdateTime(LocalDateTime.now());
        AppealEntity saved = appealRepository.saveAppeal(appealEntity);

        String notifyMessage = buildMediationNotifyMessage(saved, deltaAmount);
        createAppealPrivateSessions(saved, orderEntity, mediationDTO.getStaffUserId(), notifyMessage);
        return saved;
    }

    public AppealEntity transferAppealStaff(Long appealId, AppealTransferDTO transferDTO) {
        AppealEntity appealEntity = requireAppeal(appealId);
        if (AppealStatus.PROCESSING != appealEntity.getStatus()) {
            throw new BizException(400, ErrorMessageConstants.APPEAL_NOT_IN_PROCESSING_STATUS);
        }
        OrderEntity orderEntity = requireOrder(appealEntity.getOrderId());
        appealEntity.setAssignedStaffUserId(transferDTO.getToStaffUserId());
        appealEntity.setUpdateTime(LocalDateTime.now());
        appealEntity.setProcessNote(transferDTO.getTransferNote());
        AppealEntity saved = appealRepository.saveAppeal(appealEntity);
        createAppealPrivateSessions(saved, orderEntity, transferDTO.getToStaffUserId(), "申诉已完成客服转接，请与新客服继续沟通。");
        return saved;
    }

    public AppealEntity continueOriginalFlow(Long appealId, AppealContinueDTO continueDTO) {
        AppealEntity appealEntity = requireAppeal(appealId);
        if (AppealStatus.PROCESSING != appealEntity.getStatus()) {
            throw new BizException(400, ErrorMessageConstants.APPEAL_NOT_IN_PROCESSING_STATUS);
        }
        
        // 如果尚未分配客服，自动分配当前操作员
        if (appealEntity.getAssignedStaffUserId() == null) {
            appealEntity.setAssignedStaffUserId(continueDTO.getStaffUserId());
        } else if (!appealEntity.getAssignedStaffUserId().equals(continueDTO.getStaffUserId())) {
            throw new BizException(403, ErrorMessageConstants.STAFF_NOT_ASSIGNED_TO_APPEAL);
        }

        OrderEntity orderEntity = requireOrder(appealEntity.getOrderId());
        
        // 恢复订单为进行中状态（固定为 IN_PROGRESS）
        orderEntity.setStatus(OrderStatus.IN_PROGRESS);
        orderEntity.setUpdateTime(LocalDateTime.now());
        orderRepository.saveOrder(orderEntity);

        // 完成申诉
        appealEntity.setProcessResult("CONTINUED");
        appealEntity.setProcessNote(continueDTO.getProcessNote());
        appealEntity.setStatus(AppealStatus.COMPLETED);
        appealEntity.setUpdateTime(LocalDateTime.now());
        AppealEntity saved = appealRepository.saveAppeal(appealEntity);

        createAppealPrivateSessions(saved, orderEntity, continueDTO.getStaffUserId(), 
            "申诉已处理完毕，订单将继续按原流程执行。");
        return saved;
    }

    public List<AppealEntity> queryAppealList(Long userId, Long orderId) {
        if (userId == null && orderId == null) {
            throw new BizException(400, ErrorMessageConstants.USER_ID_OR_ORDER_ID_REQUIRED);
        }
        List<AppealEntity> source = orderId == null
                ? appealRepository.queryByApplicantUserId(userId)
                : appealRepository.queryByOrderId(orderId);
        if (userId == null) {
            return source;
        }
        List<AppealEntity> result = new ArrayList<>(source.size());
        for (AppealEntity item : source) {
            if (userId.equals(item.getApplicantUserId())) {
                result.add(item);
            }
        }
        return result;
    }

    public PageResultDTO<AppealEntity> pageAppealList(long pageNo, long pageSize, Long userId, Long orderId) {
        return appealRepository.pageAppeals(pageNo, pageSize, userId, orderId);
    }

    private BigDecimal resolveActualPaidAmount(AppealMediationDTO mediationDTO) {
        if (mediationDTO.getActualPaidAmountFen() != null) {
            if (mediationDTO.getActualPaidAmountFen() < 0) {
                throw new BizException(400, ErrorMessageConstants.AMOUNT_INVALID);
            }
            return BigDecimal.valueOf(mediationDTO.getActualPaidAmountFen())
                    .divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
        }
        if (mediationDTO.getActualPaidAmount() == null || mediationDTO.getActualPaidAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new BizException(400, ErrorMessageConstants.AMOUNT_INVALID);
        }
        return mediationDTO.getActualPaidAmount();
    }

    private void createAppealPaymentRecord(Long userId, Long orderId, BigDecimal amount, String bizType, String status) {
        PaymentRecordEntity paymentRecordEntity = new PaymentRecordEntity();
        paymentRecordEntity.setUserId(userId);
        paymentRecordEntity.setOrderId(orderId);
        paymentRecordEntity.setPaymentType("BALANCE");
        paymentRecordEntity.setBizType(bizType);
        paymentRecordEntity.setAmount(amount);
        paymentRecordEntity.setStatus(status);
        paymentRecordEntity.setCreateTime(LocalDateTime.now());
        paymentRecordEntity.setUpdateTime(LocalDateTime.now());
        paymentRecordEntity.setDeleted(0);
        paymentRecordEntity.setVersion(0);
        paymentRepository.savePaymentRecord(paymentRecordEntity);
    }

    private void createAppealPrivateSessions(AppealEntity appealEntity, OrderEntity orderEntity, Long staffUserId, String notifyMessage) {
        if (staffUserId == null || staffUserId <= 0) {
            throw new BizException(400, ErrorMessageConstants.INVALID_STAFF_USER_ID);
        }
        if (orderEntity.getPublisherUserId() == null || orderEntity.getPublisherUserId() <= 0) {
            throw new BizException(400, ErrorMessageConstants.INVALID_PUBLISHER_USER_ID);
        }
        if (orderEntity.getWorkerUserId() == null || orderEntity.getWorkerUserId() <= 0) {
            throw new BizException(400, ErrorMessageConstants.INVALID_WORKER_USER_ID);
        }
        String publisherSessionId = buildAppealSessionId(appealEntity.getId(), staffUserId, orderEntity.getPublisherUserId());
        String workerSessionId = buildAppealSessionId(appealEntity.getId(), staffUserId, orderEntity.getWorkerUserId());
        joinTwoPartySession(publisherSessionId, staffUserId, orderEntity.getPublisherUserId());
        joinTwoPartySession(workerSessionId, staffUserId, orderEntity.getWorkerUserId());
        sendSystemMessage(publisherSessionId, staffUserId, notifyMessage);
        sendSystemMessage(workerSessionId, staffUserId, notifyMessage);
    }

    private void joinTwoPartySession(String sessionId, Long staffUserId, Long userId) {
        ChatSessionJoinDTO staffJoin = new ChatSessionJoinDTO();
        staffJoin.setSessionId(sessionId);
        staffJoin.setUserId(staffUserId);
        chatAppService.joinSession(staffJoin);

        ChatSessionJoinDTO userJoin = new ChatSessionJoinDTO();
        userJoin.setSessionId(sessionId);
        userJoin.setUserId(userId);
        chatAppService.joinSession(userJoin);
    }

    private void sendSystemMessage(String sessionId, Long staffUserId, String content) {
        ChatSendDTO message = new ChatSendDTO();
        message.setSessionId(sessionId);
        message.setSenderId(staffUserId);
        message.setContent(content);
        chatAppService.sendMessage(message);
    }

    private String buildAppealSessionId(Long appealId, Long staffUserId, Long userId) {
        return "ap_" + encodeSessionPart(appealId)
                + "_s_" + encodeSessionPart(staffUserId)
                + "_u_" + encodeSessionPart(userId);
    }

    private String encodeSessionPart(Long value) {
        if (value == null) {
            return "0";
        }
        return Long.toUnsignedString(value, 36);
    }

    private String buildMediationNotifyMessage(AppealEntity appealEntity, BigDecimal deltaAmount) {
        String settlementAction;
        if (deltaAmount.compareTo(BigDecimal.ZERO) > 0) {
            settlementAction = "SUPPLEMENT";
        } else if (deltaAmount.compareTo(BigDecimal.ZERO) < 0) {
            settlementAction = "REFUND";
        } else {
            settlementAction = "UNCHANGED";
        }
        return "appeal mediation done: expected=" + appealEntity.getRequirementAmount()
                + ", actual=" + appealEntity.getActualPaidAmount()
                + ", action=" + settlementAction
                + ", delta=" + deltaAmount.abs();
    }

    private AppealEntity requireAppeal(Long appealId) {
        return appealRepository.findById(appealId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.APPEAL_NOT_FOUND));
    }

    private OrderEntity requireOrder(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new BizException(404, ErrorMessageConstants.ORDER_NOT_FOUND));
    }

    private String normalizeResult(String result) {
        return result == null ? "" : result.trim().toUpperCase();
    }

    private String joinEvidenceUrls(List<String> evidenceUrls) {
        if (evidenceUrls == null || evidenceUrls.isEmpty()) {
            return "";
        }
        return String.join(",", evidenceUrls);
    }
}



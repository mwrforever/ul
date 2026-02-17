package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.enums.AppealStatus;
import com.universe.life.domain.repository.AppealRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.interfaces.rest.dto.AppealProcessDTO;
import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AppealAppService {

    private final AppealRepository appealRepository;
    private final OrderRepository orderRepository;

    public AppealAppService(AppealRepository appealRepository, OrderRepository orderRepository) {
        this.appealRepository = appealRepository;
        this.orderRepository = orderRepository;
    }

    public Long submitAppeal(AppealSubmitDTO appealSubmitDTO) {
        OrderEntity orderEntity = orderRepository.findById(appealSubmitDTO.getOrderId())
                .orElseThrow(() -> new BizException(404, "order not found"));
        Long userId = appealSubmitDTO.getUserId();
        if (!userId.equals(orderEntity.getPublisherUserId()) && !userId.equals(orderEntity.getWorkerUserId())) {
            throw new BizException(403, "appeal permission denied");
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
        AppealEntity appealEntity = appealRepository.findById(appealId)
                .orElseThrow(() -> new BizException(404, "appeal not found"));
        if (AppealStatus.COMPLETED == appealEntity.getStatus()) {
            throw new BizException(400, "appeal already completed");
        }
        appealEntity.setStatus(AppealStatus.COMPLETED);
        appealEntity.setProcessResult(appealProcessDTO.getProcessResult());
        appealEntity.setProcessNote(appealProcessDTO.getProcessNote());
        appealEntity.setUpdateTime(LocalDateTime.now());
        return appealRepository.saveAppeal(appealEntity);
    }

    public List<AppealEntity> queryAppealList(Long userId, Long orderId) {
        if (userId == null && orderId == null) {
            throw new BizException(400, "userId or orderId is required");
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

    private String joinEvidenceUrls(List<String> evidenceUrls) {
        if (evidenceUrls == null || evidenceUrls.isEmpty()) {
            return "";
        }
        return String.join(",", evidenceUrls);
    }
}

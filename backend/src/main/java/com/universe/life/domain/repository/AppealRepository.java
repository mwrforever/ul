package com.universe.life.domain.repository;

import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.AppealEntity;
import java.util.List;
import java.util.Optional;

public interface AppealRepository {
    AppealEntity saveAppeal(AppealEntity appealEntity);
    Optional<AppealEntity> findById(Long id);
    List<AppealEntity> queryAll();
    PageResultDTO<AppealEntity> pageAppeals(long pageNo, long pageSize, Long applicantUserId, Long orderId);
    List<AppealEntity> queryByApplicantUserId(Long applicantUserId);
    List<AppealEntity> queryByOrderId(Long orderId);
}


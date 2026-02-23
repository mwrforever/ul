package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.domain.enums.AppealStatus;
import com.universe.life.domain.repository.AppealRepository;
import com.universe.life.infrastructure.persistence.mapper.AppealMapper;
import com.universe.life.infrastructure.persistence.po.AppealPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class AppealRepositoryMysqlImpl implements AppealRepository {

    private final AppealMapper appealMapper;

    public AppealRepositoryMysqlImpl(AppealMapper appealMapper) {
        this.appealMapper = appealMapper;
    }

    @Override
    public AppealEntity saveAppeal(AppealEntity appealEntity) {
        AppealPO appealPO = toAppealPO(appealEntity);
        if (appealPO.getId() == null) {
            appealMapper.insert(appealPO);
            appealEntity.setId(appealPO.getId());
            return appealEntity;
        }
        appealMapper.updateById(appealPO);
        return appealEntity;
    }

    @Override
    public Optional<AppealEntity> findById(Long id) {
        return Optional.ofNullable(toAppealEntity(appealMapper.selectById(id)));
    }

    @Override
    public List<AppealEntity> queryAll() {
        LambdaQueryWrapper<AppealPO> wrapper = new LambdaQueryWrapper<AppealPO>()
                .orderByDesc(AppealPO::getCreateTime)
                .orderByDesc(AppealPO::getId);
        return toAppealEntityList(appealMapper.selectList(wrapper));
    }

    @Override
    public PageResultDTO<AppealEntity> pageAppeals(long pageNo, long pageSize, Long applicantUserId, Long orderId) {
        long safePageNo = Math.max(1, pageNo);
        long safePageSize = Math.max(1, Math.min(200, pageSize));
        Page<AppealPO> page = new Page<>(safePageNo, safePageSize);
        LambdaQueryWrapper<AppealPO> wrapper = new LambdaQueryWrapper<AppealPO>()
                .eq(applicantUserId != null, AppealPO::getApplicantUserId, applicantUserId)
                .eq(orderId != null, AppealPO::getOrderId, orderId)
                .orderByDesc(AppealPO::getCreateTime)
                .orderByDesc(AppealPO::getId);
        Page<AppealPO> resultPage = appealMapper.selectPage(page, wrapper);
        return new PageResultDTO<>(safePageNo, safePageSize, resultPage.getTotal(), toAppealEntityList(resultPage.getRecords()));
    }

    @Override
    public List<AppealEntity> queryByApplicantUserId(Long applicantUserId) {
        LambdaQueryWrapper<AppealPO> wrapper = new LambdaQueryWrapper<AppealPO>()
                .eq(AppealPO::getApplicantUserId, applicantUserId);
        return toAppealEntityList(appealMapper.selectList(wrapper));
    }

    @Override
    public List<AppealEntity> queryByOrderId(Long orderId) {
        LambdaQueryWrapper<AppealPO> wrapper = new LambdaQueryWrapper<AppealPO>()
                .eq(AppealPO::getOrderId, orderId);
        return toAppealEntityList(appealMapper.selectList(wrapper));
    }

    private List<AppealEntity> toAppealEntityList(List<AppealPO> appealPOList) {
        List<AppealEntity> result = new ArrayList<>(appealPOList.size());
        for (AppealPO item : appealPOList) {
            result.add(toAppealEntity(item));
        }
        return result;
    }

    private AppealPO toAppealPO(AppealEntity appealEntity) {
        AppealPO appealPO = new AppealPO();
        appealPO.setId(appealEntity.getId());
        appealPO.setOrderId(appealEntity.getOrderId());
        appealPO.setApplicantUserId(appealEntity.getApplicantUserId());
        appealPO.setAppealType(appealEntity.getAppealType());
        appealPO.setReason(appealEntity.getReason());
        appealPO.setEvidenceUrls(appealEntity.getEvidenceUrls());
        appealPO.setStatus(appealEntity.getStatus() == null ? null : appealEntity.getStatus().ordinal());
        appealPO.setAssignedStaffUserId(appealEntity.getAssignedStaffUserId());
        appealPO.setRequirementAmount(appealEntity.getRequirementAmount());
        appealPO.setActualPaidAmount(appealEntity.getActualPaidAmount());
        appealPO.setProcessResult(appealEntity.getProcessResult());
        appealPO.setProcessNote(appealEntity.getProcessNote());
        appealPO.setCreateTime(appealEntity.getCreateTime());
        appealPO.setUpdateTime(appealEntity.getUpdateTime());
        appealPO.setDeleted(appealEntity.getDeleted());
        appealPO.setVersion(appealEntity.getVersion());
        return appealPO;
    }

    private AppealEntity toAppealEntity(AppealPO appealPO) {
        if (appealPO == null) {
            return null;
        }
        AppealEntity appealEntity = new AppealEntity();
        appealEntity.setId(appealPO.getId());
        appealEntity.setOrderId(appealPO.getOrderId());
        appealEntity.setApplicantUserId(appealPO.getApplicantUserId());
        appealEntity.setAppealType(appealPO.getAppealType());
        appealEntity.setReason(appealPO.getReason());
        appealEntity.setEvidenceUrls(appealPO.getEvidenceUrls());
        appealEntity.setStatus(appealPO.getStatus() == null ? null : AppealStatus.values()[appealPO.getStatus()]);
        appealEntity.setAssignedStaffUserId(appealPO.getAssignedStaffUserId());
        appealEntity.setRequirementAmount(appealPO.getRequirementAmount());
        appealEntity.setActualPaidAmount(appealPO.getActualPaidAmount());
        appealEntity.setProcessResult(appealPO.getProcessResult());
        appealEntity.setProcessNote(appealPO.getProcessNote());
        appealEntity.setCreateTime(appealPO.getCreateTime());
        appealEntity.setUpdateTime(appealPO.getUpdateTime());
        appealEntity.setDeleted(appealPO.getDeleted());
        appealEntity.setVersion(appealPO.getVersion());
        return appealEntity;
    }
}

package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.ComplaintEntity;
import com.universe.life.domain.repository.ComplaintRepository;
import com.universe.life.infrastructure.mapper.ComplaintMapper;
import com.universe.life.infrastructure.po.ComplaintPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class ComplaintRepositoryImpl implements ComplaintRepository {

    private final ComplaintMapper complaintMapper;

    @Override
    public ComplaintEntity save(ComplaintEntity complaintEntity) {
        ComplaintPO po = convertToPO(complaintEntity);
        complaintMapper.insert(po);
        return convertToEntity(po);
    }

    @Override
    public ComplaintEntity update(ComplaintEntity complaintEntity) {
        ComplaintPO po = convertToPO(complaintEntity);
        complaintMapper.updateById(po);
        return complaintEntity;
    }

    @Override
    public ComplaintEntity findById(Long id) {
        return convertToEntity(complaintMapper.selectById(id));
    }

    @Override
    public List<ComplaintEntity> findByOrderId(Long orderId) {
        List<ComplaintPO> list = complaintMapper.selectList(
                new LambdaQueryWrapper<ComplaintPO>().eq(ComplaintPO::getOrderId, orderId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<ComplaintEntity> findByComplainantId(Long complainantId) {
        List<ComplaintPO> list = complaintMapper.selectList(
                new LambdaQueryWrapper<ComplaintPO>().eq(ComplaintPO::getComplainantId, complainantId)
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    @Override
    public List<ComplaintEntity> findPending() {
        List<ComplaintPO> list = complaintMapper.selectList(
                new LambdaQueryWrapper<ComplaintPO>().eq(ComplaintPO::getStatus, "pending")
        );
        return list.stream().map(this::convertToEntity).collect(Collectors.toList());
    }

    private ComplaintPO convertToPO(ComplaintEntity entity) {
        ComplaintPO po = new ComplaintPO();
        po.setId(entity.getId());
        po.setOrderId(entity.getOrderId());
        po.setComplainantId(entity.getComplainantId());
        po.setRespondentId(entity.getRespondentId());
        po.setComplaintType(entity.getComplaintType());
        po.setReason(entity.getReason());
        po.setStatus(entity.getStatus());
        po.setResult(entity.getResult());
        po.setResultTime(entity.getResultTime());
        return po;
    }

    private ComplaintEntity convertToEntity(ComplaintPO po) {
        if (po == null) return null;
        ComplaintEntity entity = new ComplaintEntity();
        entity.setId(po.getId());
        entity.setOrderId(po.getOrderId());
        entity.setComplainantId(po.getComplainantId());
        entity.setRespondentId(po.getRespondentId());
        entity.setComplaintType(po.getComplaintType());
        entity.setReason(po.getReason());
        entity.setStatus(po.getStatus());
        entity.setResult(po.getResult());
        entity.setResultTime(po.getResultTime());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

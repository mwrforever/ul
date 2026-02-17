package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.TransactionEntity;
import com.universe.life.domain.repository.TransactionRepository;
import com.universe.life.infrastructure.mapper.TransactionMapper;
import com.universe.life.infrastructure.po.TransactionPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class TransactionRepositoryImpl implements TransactionRepository {

    private final TransactionMapper transactionMapper;

    @Override
    public TransactionEntity save(TransactionEntity transactionEntity) {
        TransactionPO po = convertToPO(transactionEntity);
        transactionMapper.insert(po);
        return convertToEntity(po);
    }

    @Override
    public TransactionEntity findById(Long id) {
        TransactionPO po = transactionMapper.selectById(id);
        return convertToEntity(po);
    }

    @Override
    public List<TransactionEntity> findByUserId(Long userId) {
        List<TransactionPO> poList = transactionMapper.selectList(
                new LambdaQueryWrapper<TransactionPO>().eq(TransactionPO::getUserId, userId)
        );
        return poList.stream().map(this::convertToEntity).toList();
    }

    @Override
    public List<TransactionEntity> findByType(String type) {
        List<TransactionPO> poList = transactionMapper.selectList(
                new LambdaQueryWrapper<TransactionPO>().eq(TransactionPO::getType, type)
        );
        return poList.stream().map(this::convertToEntity).toList();
    }

    private TransactionPO convertToPO(TransactionEntity entity) {
        TransactionPO po = new TransactionPO();
        po.setId(entity.getId());
        po.setTransactionNo(entity.getTransactionNo());
        po.setUserId(entity.getUserId());
        po.setType(entity.getType());
        po.setAmount(entity.getAmount());
        po.setBeforeBalance(entity.getBeforeBalance());
        po.setAfterBalance(entity.getAfterBalance());
        po.setOrderId(entity.getOrderId());
        po.setStatus(entity.getStatus());
        po.setRemark(entity.getRemark());
        return po;
    }

    private TransactionEntity convertToEntity(TransactionPO po) {
        if (po == null) return null;
        TransactionEntity entity = new TransactionEntity();
        entity.setId(po.getId());
        entity.setTransactionNo(po.getTransactionNo());
        entity.setUserId(po.getUserId());
        entity.setType(po.getType());
        entity.setAmount(po.getAmount());
        entity.setBeforeBalance(po.getBeforeBalance());
        entity.setAfterBalance(po.getAfterBalance());
        entity.setOrderId(po.getOrderId());
        entity.setStatus(po.getStatus());
        entity.setRemark(po.getRemark());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        return entity;
    }
}

package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.infrastructure.persistence.mapper.PaymentRecordMapper;
import com.universe.life.infrastructure.persistence.po.PaymentRecordPO;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
public class PaymentRepositoryMysqlImpl implements PaymentRepository {

    private final PaymentRecordMapper paymentRecordMapper;

    public PaymentRepositoryMysqlImpl(PaymentRecordMapper paymentRecordMapper) {
        this.paymentRecordMapper = paymentRecordMapper;
    }

    @Override
    public PaymentRecordEntity savePaymentRecord(PaymentRecordEntity paymentRecordEntity) {
        PaymentRecordPO paymentRecordPO = toPaymentRecordPO(paymentRecordEntity);
        if (paymentRecordPO.getId() == null) {
            paymentRecordMapper.insert(paymentRecordPO);
            paymentRecordEntity.setId(paymentRecordPO.getId());
            return paymentRecordEntity;
        }
        paymentRecordMapper.updateById(paymentRecordPO);
        return paymentRecordEntity;
    }

    @Override
    public Optional<PaymentRecordEntity> findById(Long id) {
        return Optional.ofNullable(toPaymentRecordEntity(paymentRecordMapper.selectById(id)));
    }

    @Override
    public List<PaymentRecordEntity> queryByUserId(Long userId) {
        List<PaymentRecordPO> paymentRecordPOS = paymentRecordMapper.selectList(
                new LambdaQueryWrapper<PaymentRecordPO>().eq(PaymentRecordPO::getUserId, userId));
        List<PaymentRecordEntity> result = new ArrayList<>(paymentRecordPOS.size());
        for (PaymentRecordPO item : paymentRecordPOS) {
            result.add(toPaymentRecordEntity(item));
        }
        return result;
    }

    private PaymentRecordPO toPaymentRecordPO(PaymentRecordEntity entity) {
        PaymentRecordPO po = new PaymentRecordPO();
        po.setId(entity.getId());
        po.setUserId(entity.getUserId());
        po.setOrderId(entity.getOrderId());
        po.setPaymentType(entity.getPaymentType());
        po.setBizType(entity.getBizType());
        po.setAmount(entity.getAmount());
        po.setStatus(entity.getStatus());
        po.setCreateTime(entity.getCreateTime());
        po.setUpdateTime(entity.getUpdateTime());
        po.setDeleted(entity.getDeleted());
        po.setVersion(entity.getVersion());
        return po;
    }

    private PaymentRecordEntity toPaymentRecordEntity(PaymentRecordPO po) {
        PaymentRecordEntity entity = new PaymentRecordEntity();
        entity.setId(po.getId());
        entity.setUserId(po.getUserId());
        entity.setOrderId(po.getOrderId());
        entity.setPaymentType(po.getPaymentType());
        entity.setBizType(po.getBizType());
        entity.setAmount(po.getAmount());
        entity.setStatus(po.getStatus());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

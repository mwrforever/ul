package com.universe.life.domain.repository;

import com.universe.life.domain.entity.PaymentRecordEntity;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository {
    PaymentRecordEntity savePaymentRecord(PaymentRecordEntity paymentRecordEntity);
    Optional<PaymentRecordEntity> findById(Long id);
    List<PaymentRecordEntity> queryByUserId(Long userId);
}


package com.universe.life.infrastructure.repository;

import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.repository.PaymentRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class PaymentRepositoryImpl implements PaymentRepository {

    private final Map<Long, PaymentRecordEntity> paymentStore = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public PaymentRecordEntity savePaymentRecord(PaymentRecordEntity paymentRecordEntity) {
        if (paymentRecordEntity.getId() == null) {
            paymentRecordEntity.setId(idGenerator.getAndIncrement());
        }
        paymentStore.put(paymentRecordEntity.getId(), paymentRecordEntity);
        return paymentRecordEntity;
    }

    @Override
    public Optional<PaymentRecordEntity> findById(Long id) {
        return Optional.ofNullable(paymentStore.get(id));
    }

    @Override
    public List<PaymentRecordEntity> queryByUserId(Long userId) {
        List<PaymentRecordEntity> result = new ArrayList<>();
        for (PaymentRecordEntity item : paymentStore.values()) {
            if (userId.equals(item.getUserId())) {
                result.add(item);
            }
        }
        return result;
    }
}



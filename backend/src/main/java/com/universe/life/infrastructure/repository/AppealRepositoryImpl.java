package com.universe.life.infrastructure.repository;

import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.domain.repository.AppealRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Repository;

@Repository
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "memory", matchIfMissing = true)
public class AppealRepositoryImpl implements AppealRepository {

    private final Map<Long, AppealEntity> appealStore = new ConcurrentHashMap<>(64);
    private final AtomicLong idGenerator = new AtomicLong(1L);

    @Override
    public AppealEntity saveAppeal(AppealEntity appealEntity) {
        if (appealEntity.getId() == null) {
            appealEntity.setId(idGenerator.getAndIncrement());
        }
        appealStore.put(appealEntity.getId(), appealEntity);
        return appealEntity;
    }

    @Override
    public Optional<AppealEntity> findById(Long id) {
        return Optional.ofNullable(appealStore.get(id));
    }

    @Override
    public List<AppealEntity> queryAll() {
        return new ArrayList<>(appealStore.values());
    }

    @Override
    public PageResultDTO<AppealEntity> pageAppeals(long pageNo, long pageSize, Long applicantUserId, Long orderId) {
        long safePageNo = Math.max(1, pageNo);
        long safePageSize = Math.max(1, Math.min(200, pageSize));

        List<AppealEntity> filtered = new ArrayList<>();
        for (AppealEntity item : appealStore.values()) {
            if (applicantUserId != null && !applicantUserId.equals(item.getApplicantUserId())) {
                continue;
            }
            if (orderId != null && !orderId.equals(item.getOrderId())) {
                continue;
            }
            filtered.add(item);
        }

        filtered.sort(Comparator
                .comparing(AppealEntity::getCreateTime, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(AppealEntity::getId, Comparator.nullsLast(Comparator.naturalOrder()))
                .reversed());

        long total = filtered.size();
        int fromIndex = (int) Math.min((safePageNo - 1) * safePageSize, total);
        int toIndex = (int) Math.min(fromIndex + safePageSize, total);
        List<AppealEntity> records = filtered.subList(fromIndex, toIndex);
        return new PageResultDTO<>(safePageNo, safePageSize, total, records);
    }

    @Override
    public List<AppealEntity> queryByApplicantUserId(Long applicantUserId) {
        List<AppealEntity> result = new ArrayList<>();
        for (AppealEntity item : appealStore.values()) {
            if (applicantUserId.equals(item.getApplicantUserId())) {
                result.add(item);
            }
        }
        return result;
    }

    @Override
    public List<AppealEntity> queryByOrderId(Long orderId) {
        List<AppealEntity> result = new ArrayList<>();
        for (AppealEntity item : appealStore.values()) {
            if (orderId.equals(item.getOrderId())) {
                result.add(item);
            }
        }
        return result;
    }
}

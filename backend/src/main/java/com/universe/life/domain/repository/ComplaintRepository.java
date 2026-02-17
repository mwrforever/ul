package com.universe.life.domain.repository;

import com.universe.life.domain.entity.ComplaintEntity;

import java.util.List;

public interface ComplaintRepository {

    ComplaintEntity save(ComplaintEntity complaintEntity);

    ComplaintEntity update(ComplaintEntity complaintEntity);

    ComplaintEntity findById(Long id);

    List<ComplaintEntity> findByOrderId(Long orderId);

    List<ComplaintEntity> findByComplainantId(Long complainantId);

    List<ComplaintEntity> findPending();
}

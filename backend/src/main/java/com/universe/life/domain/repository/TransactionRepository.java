package com.universe.life.domain.repository;

import com.universe.life.domain.entity.TransactionEntity;

import java.util.List;

public interface TransactionRepository {

    TransactionEntity save(TransactionEntity transactionEntity);

    TransactionEntity findById(Long id);

    List<TransactionEntity> findByUserId(Long userId);

    List<TransactionEntity> findByType(String type);
}

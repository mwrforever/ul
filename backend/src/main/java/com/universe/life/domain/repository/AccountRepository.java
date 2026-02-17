package com.universe.life.domain.repository;

import com.universe.life.domain.entity.AccountEntity;

public interface AccountRepository {

    AccountEntity save(AccountEntity accountEntity);

    AccountEntity update(AccountEntity accountEntity);

    AccountEntity findByUserId(Long userId);
}

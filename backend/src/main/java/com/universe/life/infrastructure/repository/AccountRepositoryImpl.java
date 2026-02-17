package com.universe.life.infrastructure.repository;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.universe.life.domain.entity.AccountEntity;
import com.universe.life.domain.repository.AccountRepository;
import com.universe.life.infrastructure.mapper.AccountMapper;
import com.universe.life.infrastructure.po.AccountPO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class AccountRepositoryImpl implements AccountRepository {

    private final AccountMapper accountMapper;

    @Override
    public AccountEntity save(AccountEntity accountEntity) {
        AccountPO po = convertToPO(accountEntity);
        accountMapper.insert(po);
        return convertToEntity(po);
    }

    @Override
    public AccountEntity update(AccountEntity accountEntity) {
        AccountPO po = convertToPO(accountEntity);
        accountMapper.updateById(po);
        return accountEntity;
    }

    @Override
    public AccountEntity findByUserId(Long userId) {
        AccountPO po = accountMapper.selectOne(
                new LambdaQueryWrapper<AccountPO>().eq(AccountPO::getUserId, userId)
        );
        return convertToEntity(po);
    }

    private AccountPO convertToPO(AccountEntity entity) {
        AccountPO po = new AccountPO();
        po.setId(entity.getId());
        po.setUserId(entity.getUserId());
        po.setBalance(entity.getBalance());
        po.setFrozenBalance(entity.getFrozenBalance());
        po.setTotalIncome(entity.getTotalIncome());
        po.setTotalExpense(entity.getTotalExpense());
        return po;
    }

    private AccountEntity convertToEntity(AccountPO po) {
        if (po == null) return null;
        AccountEntity entity = new AccountEntity();
        entity.setId(po.getId());
        entity.setUserId(po.getUserId());
        entity.setBalance(po.getBalance());
        entity.setFrozenBalance(po.getFrozenBalance());
        entity.setTotalIncome(po.getTotalIncome());
        entity.setTotalExpense(po.getTotalExpense());
        entity.setCreateTime(po.getCreateTime());
        entity.setUpdateTime(po.getUpdateTime());
        entity.setDeleted(po.getDeleted());
        entity.setVersion(po.getVersion());
        return entity;
    }
}

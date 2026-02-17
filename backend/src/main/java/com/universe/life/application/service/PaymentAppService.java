package com.universe.life.application.service;

import com.universe.life.domain.entity.AccountEntity;
import com.universe.life.domain.entity.PaymentEntity;
import com.universe.life.domain.entity.TransactionEntity;
import com.universe.life.domain.repository.AccountRepository;
import com.universe.life.domain.repository.TransactionRepository;
import com.universe.life.infrastructure.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentAppService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public AccountEntity getOrCreateAccount(Long userId) {
        AccountEntity account = accountRepository.findByUserId(userId);
        if (account == null) {
            account = new AccountEntity();
            account.setUserId(userId);
            account.setBalance(BigDecimal.ZERO);
            account.setFrozenBalance(BigDecimal.ZERO);
            account.setTotalIncome(BigDecimal.ZERO);
            account.setTotalExpense(BigDecimal.ZERO);
            account = accountRepository.save(account);
            log.info("创建账户: {}", userId);
        }
        return account;
    }

    public AccountEntity getAccount(Long userId) {
        AccountEntity account = accountRepository.findByUserId(userId);
        if (account == null) {
            throw new BusinessException(404, "账户不存在");
        }
        return account;
    }

    @Transactional
    public PaymentEntity createRecharge(Long userId, BigDecimal amount, String paymentMethod) {
        AccountEntity account = getOrCreateAccount(userId);

        PaymentEntity payment = new PaymentEntity();
        payment.setPaymentNo("R" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6));
        payment.setUserId(userId);
        payment.setAmount(amount);
        payment.setPaymentMethod(paymentMethod);
        payment.setPaymentType("recharge");
        payment.setStatus("pending");

        log.info("创建充值订单: {}", payment.getPaymentNo());
        return payment;
    }

    @Transactional
    public void processRechargeSuccess(String paymentNo, String tradeNo) {
        log.info("充值成功: {}", paymentNo);
    }

    @Transactional
    public PaymentEntity createWithdraw(Long userId, BigDecimal amount, String paymentMethod, String accountNo) {
        AccountEntity account = getAccount(userId);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new BusinessException(400, "余额不足");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.update(account);

        createTransaction(userId, "withdraw", amount, account.getBalance(), null, "提现");

        PaymentEntity payment = new PaymentEntity();
        payment.setPaymentNo("W" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6));
        payment.setUserId(userId);
        payment.setAmount(amount);
        payment.setPaymentMethod(paymentMethod);
        payment.setPaymentType("withdraw");
        payment.setStatus("pending");

        log.info("创建提现订单: {}", payment.getPaymentNo());
        return payment;
    }

    @Transactional
    public void freezeDeposit(Long userId, BigDecimal amount, Long orderId) {
        AccountEntity account = getAccount(userId);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new BusinessException(400, "余额不足");
        }

        account.setBalance(account.getBalance().subtract(amount));
        account.setFrozenBalance(account.getFrozenBalance().add(amount));
        accountRepository.update(account);

        createTransaction(userId, "freeze", amount, account.getBalance(), orderId, "冻结保证金");
        log.info("冻结保证金: userId={}, amount={}", userId, amount);
    }

    @Transactional
    public void unfreezeDeposit(Long userId, BigDecimal amount, Long orderId) {
        AccountEntity account = getAccount(userId);

        if (account.getFrozenBalance().compareTo(amount) < 0) {
            throw new BusinessException(400, "冻结金额不足");
        }

        account.setFrozenBalance(account.getFrozenBalance().subtract(amount));
        account.setBalance(account.getBalance().add(amount));
        accountRepository.update(account);

        createTransaction(userId, "unfreeze", amount, account.getBalance(), orderId, "解冻保证金");
        log.info("解冻保证金: userId={}, amount={}", userId, amount);
    }

    @Transactional
    public void payToAcceptor(Long publisherId, Long acceptorId, BigDecimal amount, Long orderId) {
        AccountEntity publisherAccount = getAccount(publisherId);
        AccountEntity acceptorAccount = getOrCreateAccount(acceptorId);

        if (publisherAccount.getBalance().compareTo(amount) < 0) {
            throw new BusinessException(400, "余额不足");
        }

        publisherAccount.setBalance(publisherAccount.getBalance().subtract(amount));
        publisherAccount.setTotalExpense(publisherAccount.getTotalExpense().add(amount));
        accountRepository.update(publisherAccount);

        createTransaction(publisherId, "payment", amount.negate(), publisherAccount.getBalance(), orderId, "支付任务赏金");

        acceptorAccount.setBalance(acceptorAccount.getBalance().add(amount));
        acceptorAccount.setTotalIncome(acceptorAccount.getTotalIncome().add(amount));
        accountRepository.update(acceptorAccount);

        createTransaction(acceptorId, "income", amount, acceptorAccount.getBalance(), orderId, "任务收入");
        log.info("支付赏金: publisherId={}, acceptorId={}, amount={}", publisherId, acceptorId, amount);
    }

    private void createTransaction(Long userId, String type, BigDecimal amount, BigDecimal balance, Long orderId, String remark) {
        TransactionEntity transaction = new TransactionEntity();
        transaction.setTransactionNo("T" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6));
        transaction.setUserId(userId);
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setBeforeBalance(balance.subtract(amount));
        transaction.setAfterBalance(balance);
        transaction.setOrderId(orderId);
        transaction.setStatus("success");
        transaction.setRemark(remark);
        transactionRepository.save(transaction);
    }

    public List<TransactionEntity> getTransactions(Long userId) {
        return transactionRepository.findByUserId(userId);
    }
}

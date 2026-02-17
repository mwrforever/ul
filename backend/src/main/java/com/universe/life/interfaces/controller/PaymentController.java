package com.universe.life.interfaces.controller;

import com.universe.life.application.service.PaymentAppService;
import com.universe.life.domain.entity.AccountEntity;
import com.universe.life.domain.entity.PaymentEntity;
import com.universe.life.domain.entity.TransactionEntity;
import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentAppService paymentAppService;

    @GetMapping("/account")
    public Result<AccountEntity> getAccount(@RequestAttribute Long userId) {
        return Result.success(paymentAppService.getAccount(userId));
    }

    @PostMapping("/recharge")
    public Result<PaymentEntity> createRecharge(
            @RequestParam BigDecimal amount,
            @RequestParam String paymentMethod,
            @RequestAttribute Long userId) {
        return Result.success(paymentAppService.createRecharge(userId, amount, paymentMethod));
    }

    @PostMapping("/withdraw")
    public Result<PaymentEntity> createWithdraw(
            @RequestParam BigDecimal amount,
            @RequestParam String paymentMethod,
            @RequestParam String accountNo,
            @RequestAttribute Long userId) {
        return Result.success(paymentAppService.createWithdraw(userId, amount, paymentMethod, accountNo));
    }

    @GetMapping("/transaction")
    public Result<List<TransactionEntity>> getTransactions(@RequestAttribute Long userId) {
        return Result.success(paymentAppService.getTransactions(userId));
    }
}

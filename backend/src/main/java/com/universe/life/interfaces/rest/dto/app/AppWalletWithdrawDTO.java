package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class AppWalletWithdrawDTO {

    private BigDecimal amount;
    private Long amountFen;

    @NotBlank
    private String accountNo;

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public Long getAmountFen() {
        return amountFen;
    }

    public void setAmountFen(Long amountFen) {
        this.amountFen = amountFen;
    }

    public String getAccountNo() {
        return accountNo;
    }

    public void setAccountNo(String accountNo) {
        this.accountNo = accountNo;
    }
}

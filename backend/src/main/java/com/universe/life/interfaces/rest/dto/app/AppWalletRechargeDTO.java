package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class AppWalletRechargeDTO {

    @NotBlank
    private String paymentType;

    private BigDecimal amount;
    private Long amountFen;

    public String getPaymentType() {
        return paymentType;
    }

    public void setPaymentType(String paymentType) {
        this.paymentType = paymentType;
    }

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
}

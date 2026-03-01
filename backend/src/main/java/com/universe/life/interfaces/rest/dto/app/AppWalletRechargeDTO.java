package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class AppWalletRechargeDTO {
    @NotBlank
    private String paymentType;
    private BigDecimal amount;
    private Long amountFen;
}


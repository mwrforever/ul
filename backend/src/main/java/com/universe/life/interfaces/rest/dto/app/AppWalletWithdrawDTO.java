package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class AppWalletWithdrawDTO {
    private BigDecimal amount;
    private Long amountFen;
    @NotBlank
    private String accountNo;
}


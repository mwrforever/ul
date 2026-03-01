package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Data;


@Data
public class AppPayDTO {
    @NotNull
    private Long orderId;
    @NotBlank
    private String paymentType;
    private BigDecimal amount;
    private Long amountFen;
    private String payPassword;
}


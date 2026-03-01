package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PayDTO {
    @NotNull
    private Long userId;
    @NotNull
    private Long orderId;
    @NotBlank
    private String paymentType;
    private BigDecimal amount;
    private Long amountFen;
    private String payPassword;
}


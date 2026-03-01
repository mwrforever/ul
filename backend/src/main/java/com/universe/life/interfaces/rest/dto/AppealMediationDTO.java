package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class AppealMediationDTO {
    @NotNull
    private Long staffUserId;
    @DecimalMin("0")
    private BigDecimal actualPaidAmount;
    private Long actualPaidAmountFen;
    @NotBlank
    private String processNote;

}


package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class AppealMediationDTO {
    @NotNull
    private Long staffUserId;
    @DecimalMin("0")
    private BigDecimal actualPaidAmount;
    private Long actualPaidAmountFen;
    @NotBlank
    private String processNote;

    public Long getStaffUserId() { return staffUserId; }
    public void setStaffUserId(Long staffUserId) { this.staffUserId = staffUserId; }
    public BigDecimal getActualPaidAmount() { return actualPaidAmount; }
    public void setActualPaidAmount(BigDecimal actualPaidAmount) { this.actualPaidAmount = actualPaidAmount; }
    public Long getActualPaidAmountFen() { return actualPaidAmountFen; }
    public void setActualPaidAmountFen(Long actualPaidAmountFen) { this.actualPaidAmountFen = actualPaidAmountFen; }
    public String getProcessNote() { return processNote; }
    public void setProcessNote(String processNote) { this.processNote = processNote; }
}

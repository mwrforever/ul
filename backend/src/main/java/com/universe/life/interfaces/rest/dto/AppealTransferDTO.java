package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AppealTransferDTO {
    @NotNull
    private Long toStaffUserId;
    @NotBlank
    private String transferNote;

    public Long getToStaffUserId() { return toStaffUserId; }
    public void setToStaffUserId(Long toStaffUserId) { this.toStaffUserId = toStaffUserId; }
    public String getTransferNote() { return transferNote; }
    public void setTransferNote(String transferNote) { this.transferNote = transferNote; }
}

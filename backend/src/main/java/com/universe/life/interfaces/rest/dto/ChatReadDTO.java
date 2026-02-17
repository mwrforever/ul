package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotNull;

public class ChatReadDTO {
    @NotNull
    private Long userId;
    private Long lastReadSeq;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getLastReadSeq() { return lastReadSeq; }
    public void setLastReadSeq(Long lastReadSeq) { this.lastReadSeq = lastReadSeq; }
}

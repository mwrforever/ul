package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;

public class AppealProcessDTO {
    @NotBlank
    private String processResult;
    @NotBlank
    private String processNote;

    public String getProcessResult() { return processResult; }
    public void setProcessResult(String processResult) { this.processResult = processResult; }
    public String getProcessNote() { return processNote; }
    public void setProcessNote(String processNote) { this.processNote = processNote; }
}

package com.universe.life.interfaces.rest.dto.app;

import jakarta.validation.constraints.NotBlank;

public class AppPayPasswordSetDTO {
    @NotBlank
    private String payPassword;
    @NotBlank
    private String captchaCode;

    public String getPayPassword() {
        return payPassword;
    }

    public void setPayPassword(String payPassword) {
        this.payPassword = payPassword;
    }

    public String getCaptchaCode() {
        return captchaCode;
    }

    public void setCaptchaCode(String captchaCode) {
        this.captchaCode = captchaCode;
    }
}

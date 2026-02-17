package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthWechatLoginDTO {

    @NotBlank
    @Size(max = 128)
    private String wechatAuthCode;

    @NotBlank
    @Size(max = 128)
    private String state;

    public String getWechatAuthCode() {
        return wechatAuthCode;
    }

    public void setWechatAuthCode(String wechatAuthCode) {
        this.wechatAuthCode = wechatAuthCode;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }
}

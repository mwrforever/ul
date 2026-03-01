package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthWechatBindRegisterDTO {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 6, max = 6)
    private String captchaCode;

    private String wechatOpenId;

    @Size(max = 128)
    private String wechatAuthCode;
public void setEmail(String email) {
        this.email = email;
    }
public void setCaptchaCode(String captchaCode) {
        this.captchaCode = captchaCode;
    }
public void setWechatOpenId(String wechatOpenId) {
        this.wechatOpenId = wechatOpenId;
    }
public void setWechatAuthCode(String wechatAuthCode) {
        this.wechatAuthCode = wechatAuthCode;
    }
}


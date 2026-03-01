package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthWechatLoginDTO {

    @NotBlank
    @Size(max = 128)
    private String wechatAuthCode;

    @NotBlank
    @Size(max = 128)
    private String state;
public void setWechatAuthCode(String wechatAuthCode) {
        this.wechatAuthCode = wechatAuthCode;
    }
public void setState(String state) {
        this.state = state;
    }
}


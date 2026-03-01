package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthEmailRegisterDTO {

    @NotBlank
    @Size(min = 3, max = 32)
    private String username;

    @NotBlank
    @Size(min = 8, max = 64)
    private String password;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 6, max = 6)
    private String captchaCode;

    private String phone;
public void setUsername(String username) {
        this.username = username;
    }
public void setPassword(String password) {
        this.password = password;
    }
public void setEmail(String email) {
        this.email = email;
    }
public void setCaptchaCode(String captchaCode) {
        this.captchaCode = captchaCode;
    }
public void setPhone(String phone) {
        this.phone = phone;
    }
}


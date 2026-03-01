package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminUserUpdateDTO {

    @Email(message = "email format is invalid")
    @Size(max = 128, message = "email length must <= 128")
    private String email;

    @Size(max = 32, message = "phone length must <= 32")
    private String phone;

    @Min(value = 0, message = "creditScore must >= 0")
    @Max(value = 1000, message = "creditScore must <= 1000")
    private Integer creditScore;
public void setEmail(String email) {
        this.email = email;
    }
public void setPhone(String phone) {
        this.phone = phone;
    }
public void setCreditScore(Integer creditScore) {
        this.creditScore = creditScore;
    }
}


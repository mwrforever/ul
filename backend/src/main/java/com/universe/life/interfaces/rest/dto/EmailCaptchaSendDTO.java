package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class EmailCaptchaSendDTO {
    @NotBlank
    @Email
    private String email;

    private CaptchaScene scene;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public CaptchaScene getScene() { return scene; }
    public void setScene(CaptchaScene scene) { this.scene = scene; }
}

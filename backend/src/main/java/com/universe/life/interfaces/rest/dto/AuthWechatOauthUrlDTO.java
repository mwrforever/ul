package com.universe.life.interfaces.rest.dto;

public record AuthWechatOauthUrlDTO(
        String authorizeUrl,
        String state) {
}


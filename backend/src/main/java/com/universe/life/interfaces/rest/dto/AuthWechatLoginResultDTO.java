package com.universe.life.interfaces.rest.dto;

import com.universe.life.application.service.dto.UserTokenDTO;

public record AuthWechatLoginResultDTO(
        boolean linked,
        String bindTicket,
        UserTokenDTO token) {
}


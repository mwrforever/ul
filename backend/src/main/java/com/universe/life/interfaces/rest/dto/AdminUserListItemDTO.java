package com.universe.life.interfaces.rest.dto;

import java.time.LocalDateTime;

public record AdminUserListItemDTO(
        Long userId,
        String username,
        String email,
        String phone,
        Integer creditScore,
        LocalDateTime createTime,
        LocalDateTime updateTime) {
}


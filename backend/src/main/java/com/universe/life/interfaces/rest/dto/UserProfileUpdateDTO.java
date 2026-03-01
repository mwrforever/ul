package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;


    @NotNull
    private Long userId;

    
    private String email;
    private String phone;
    
    private String avatarUrl;
}


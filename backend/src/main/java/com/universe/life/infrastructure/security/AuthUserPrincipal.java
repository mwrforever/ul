package com.universe.life.infrastructure.security;

import java.util.List;

public record AuthUserPrincipal(Long userId, String username, List<String> roles, List<String> permissions) {
}


package com.universe.life.domain.service;

import com.universe.life.infrastructure.security.AuthUserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component("pms")
public class PermissionDomainService {
    public boolean hasPermission(String permissionCode) {
        if (permissionCode == null || permissionCode.isBlank()) {
            return false;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AuthUserPrincipal principal)) {
            return false;
        }
        if (principal.roles().contains("SUPER_ADMIN")) {
            return true;
        }
        if (principal.permissions().contains(permissionCode)) {
            return true;
        }
        if ("task:add".equals(permissionCode)) {
            return true;
        }
        if ("task:audit".equals(permissionCode)) {
            return principal.permissions().contains("TASK_REVIEW");
        }
        return false;
    }
}


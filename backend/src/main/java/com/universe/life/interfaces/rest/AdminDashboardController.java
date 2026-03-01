package com.universe.life.interfaces.rest;

import com.universe.life.application.service.StatsAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.UserStatsDTO;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final StatsAppService statsAppService;

    public AdminDashboardController(StatsAppService statsAppService) {
        this.statsAppService = statsAppService;
    }

    @GetMapping("/user")
    @PreAuthorize("@pms.hasPermission('DASHBOARD_VIEW')")
    public ApiResponseDTO<UserStatsDTO> queryUserStats(@RequestParam Long userId) {
        return ApiResponseDTO.success(statsAppService.queryUserStats(userId));
    }
}


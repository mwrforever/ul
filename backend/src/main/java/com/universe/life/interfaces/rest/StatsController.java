package com.universe.life.interfaces.rest;

import com.universe.life.application.service.StatsAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.UserStatsDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsAppService statsAppService;

    public StatsController(StatsAppService statsAppService) {
        this.statsAppService = statsAppService;
    }

    @GetMapping("/user")
    public ApiResponseDTO<UserStatsDTO> queryUserStats(@RequestParam Long userId) {
        return ApiResponseDTO.success(statsAppService.queryUserStats(userId));
    }
}


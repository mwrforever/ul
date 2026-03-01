package com.universe.life.interfaces.rest;

import com.universe.life.application.service.AppealAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.interfaces.rest.dto.AppealProcessDTO;
import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/appeals")
public class AppealController {

    private final AppealAppService appealAppService;

    public AppealController(AppealAppService appealAppService) {
        this.appealAppService = appealAppService;
    }

    @PostMapping
    public ApiResponseDTO<Long> submitAppeal(@Valid @RequestBody AppealSubmitDTO appealSubmitDTO) {
        return ApiResponseDTO.success(appealAppService.submitAppeal(appealSubmitDTO));
    }

    @PostMapping("/{appealId}/process")
    public ApiResponseDTO<AppealEntity> processAppeal(
            @PathVariable Long appealId,
            @Valid @RequestBody AppealProcessDTO appealProcessDTO) {
        return ApiResponseDTO.success(appealAppService.processAppeal(appealId, appealProcessDTO));
    }

    @GetMapping
    public ApiResponseDTO<List<AppealEntity>> queryAppealList(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long orderId) {
        return ApiResponseDTO.success(appealAppService.queryAppealList(userId, orderId));
    }
}


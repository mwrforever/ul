package com.universe.life.interfaces.rest;

import com.universe.life.application.service.AppealAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.interfaces.rest.dto.AppealContinueDTO;
import com.universe.life.interfaces.rest.dto.AppealMediationDTO;
import com.universe.life.interfaces.rest.dto.AppealProcessDTO;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/appeals")
public class AdminAppealController {

    private final AppealAppService appealAppService;

    public AdminAppealController(AppealAppService appealAppService) {
        this.appealAppService = appealAppService;
    }

    @GetMapping
    @PreAuthorize("@pms.hasPermission('APPEAL_PROCESS')")
    public ApiResponseDTO<PageResultDTO<AppealEntity>> query(
            @RequestParam(defaultValue = "1") long pageNo,
            @RequestParam(defaultValue = "10") long pageSize,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long orderId) {
        return ApiResponseDTO.success(appealAppService.pageAppealList(pageNo, pageSize, userId, orderId));
    }

    @PostMapping("/{appealId}/process")
    @PreAuthorize("@pms.hasPermission('APPEAL_PROCESS')")
    public ApiResponseDTO<AppealEntity> process(@PathVariable Long appealId, @Valid @RequestBody AppealProcessDTO appealProcessDTO) {
        return ApiResponseDTO.success(appealAppService.processAppeal(appealId, appealProcessDTO));
    }

    @PostMapping("/{appealId}/mediate")
    @PreAuthorize("@pms.hasPermission('APPEAL_PROCESS')")
    public ApiResponseDTO<AppealEntity> mediate(@PathVariable Long appealId, @Valid @RequestBody AppealMediationDTO mediationDTO) {
        return ApiResponseDTO.success(appealAppService.mediateAppeal(appealId, mediationDTO));
    }

    @PostMapping("/{appealId}/continue")
    @PreAuthorize("@pms.hasPermission('APPEAL_PROCESS')")
    public ApiResponseDTO<AppealEntity> continueOriginalFlow(@PathVariable Long appealId, @Valid @RequestBody AppealContinueDTO continueDTO) {
        return ApiResponseDTO.success(appealAppService.continueOriginalFlow(appealId, continueDTO));
    }
}


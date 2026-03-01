package com.universe.life.interfaces.rest;

import com.universe.life.application.service.AppealAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.AppealEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.AppealSubmitDTO;
import com.universe.life.interfaces.rest.dto.app.AppAppealSubmitDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/appeals")
public class AppAppealController {

    private final AppealAppService appealAppService;
    private final SecurityUserContext securityUserContext;

    public AppAppealController(AppealAppService appealAppService, SecurityUserContext securityUserContext) {
        this.appealAppService = appealAppService;
        this.securityUserContext = securityUserContext;
    }

    @PostMapping
    public ApiResponseDTO<Long> submitAppeal(@Valid @RequestBody AppAppealSubmitDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        AppealSubmitDTO dto = new AppealSubmitDTO();
        dto.setOrderId(request.getOrderId());
        dto.setUserId(currentUserId);
        dto.setAppealType(request.getAppealType());
        dto.setReason(request.getReason());
        dto.setEvidenceUrls(request.getEvidenceUrls());
        return ApiResponseDTO.success(appealAppService.submitAppeal(dto));
    }

    @GetMapping
    public ApiResponseDTO<List<AppealEntity>> queryAppeals(@RequestParam(required = false) Long orderId) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(appealAppService.queryAppealList(currentUserId, orderId));
    }
}


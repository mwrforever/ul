package com.universe.life.interfaces.rest;

import com.universe.life.application.service.UserAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.UserDetailDTO;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserAppService userAppService;

    public AdminUserController(UserAppService userAppService) {
        this.userAppService = userAppService;
    }

    @GetMapping("/{userId}/detail")
    @PreAuthorize("@pms.hasPermission('USER_VIEW')")
    public ApiResponseDTO<UserDetailDTO> detail(@PathVariable Long userId, @RequestParam(defaultValue = "20") int tradeLimit) {
        return ApiResponseDTO.success(userAppService.queryUserDetail(userId, tradeLimit));
    }
}

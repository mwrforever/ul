package com.universe.life.interfaces.rest;

import com.universe.life.application.service.UserAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.common.dto.PageResultDTO;
import com.universe.life.interfaces.rest.dto.AdminUserListItemDTO;
import com.universe.life.interfaces.rest.dto.AdminUserUpdateDTO;
import com.universe.life.interfaces.rest.dto.UserDetailDTO;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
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

    @GetMapping
    @PreAuthorize("@pms.hasPermission('USER_VIEW')")
    public ApiResponseDTO<PageResultDTO<AdminUserListItemDTO>> page(
            @RequestParam(defaultValue = "1") long pageNo,
            @RequestParam(defaultValue = "10") long pageSize,
            @RequestParam(required = false) String keyword) {
        return ApiResponseDTO.success(userAppService.pageAdminUsers(pageNo, pageSize, keyword));
    }

    @PutMapping("/{userId}")
    @PreAuthorize("@pms.hasPermission('USER_VIEW')")
    public ApiResponseDTO<String> update(@PathVariable Long userId, @Valid @RequestBody AdminUserUpdateDTO updateDTO) {
        userAppService.updateAdminUser(userId, updateDTO);
        return ApiResponseDTO.success("updated");
    }

    @DeleteMapping("/{userId}")
    @PreAuthorize("@pms.hasPermission('USER_VIEW')")
    public ApiResponseDTO<String> delete(@PathVariable Long userId) {
        userAppService.deleteAdminUser(userId);
        return ApiResponseDTO.success("deleted");
    }
}


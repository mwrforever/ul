package com.universe.life.interfaces.rest;

import com.universe.life.application.service.OrganizationAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.dto.DepartmentCreateDTO;
import com.universe.life.interfaces.rest.dto.DepartmentTreeDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/org/departments")
public class AdminOrganizationController {

    private final OrganizationAppService organizationAppService;

    public AdminOrganizationController(OrganizationAppService organizationAppService) {
        this.organizationAppService = organizationAppService;
    }

    @PostMapping
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<Long> createDepartment(@Valid @RequestBody DepartmentCreateDTO departmentCreateDTO) {
        return ApiResponseDTO.success(organizationAppService.createDepartment(departmentCreateDTO));
    }

    @GetMapping("/tree")
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<List<DepartmentTreeDTO>> queryDepartmentTree() {
        return ApiResponseDTO.success(organizationAppService.queryDepartmentTree());
    }

    @PostMapping("/{departmentId}/users/{userId}")
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<String> bindUser(@PathVariable Long departmentId, @PathVariable Long userId) {
        organizationAppService.bindUser(departmentId, userId);
        return ApiResponseDTO.success("bound");
    }

    @GetMapping("/{departmentId}/users")
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<List<Long>> queryDepartmentUsers(@PathVariable Long departmentId) {
        return ApiResponseDTO.success(organizationAppService.queryDepartmentUsers(departmentId));
    }

    @PostMapping("/{departmentId}/roles")
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<String> bindRole(@PathVariable Long departmentId, @RequestParam String roleCode) {
        organizationAppService.bindRole(departmentId, roleCode);
        return ApiResponseDTO.success("bound");
    }

    @GetMapping("/{departmentId}/roles")
    @PreAuthorize("@pms.hasPermission('ORG_MANAGE')")
    public ApiResponseDTO<List<String>> queryDepartmentRoles(@PathVariable Long departmentId) {
        return ApiResponseDTO.success(organizationAppService.queryDepartmentRoles(departmentId));
    }
}


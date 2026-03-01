package com.universe.life.interfaces.rest;

import com.universe.life.application.service.OrganizationAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.interfaces.rest.support.LegacyApiDeprecationSupport;
import com.universe.life.interfaces.rest.dto.DepartmentCreateDTO;
import com.universe.life.interfaces.rest.dto.DepartmentTreeDTO;
import jakarta.servlet.http.HttpServletResponse;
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
@RequestMapping("/api/org/departments")
public class OrganizationController {

    private final OrganizationAppService organizationAppService;

    public OrganizationController(OrganizationAppService organizationAppService) {
        this.organizationAppService = organizationAppService;
    }

    @PostMapping
    public ApiResponseDTO<Long> createDepartment(
            @Valid @RequestBody DepartmentCreateDTO departmentCreateDTO,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments");
        return ApiResponseDTO.success(organizationAppService.createDepartment(departmentCreateDTO));
    }

    @GetMapping("/tree")
    public ApiResponseDTO<List<DepartmentTreeDTO>> queryDepartmentTree(HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments/tree");
        return ApiResponseDTO.success(organizationAppService.queryDepartmentTree());
    }

    @PostMapping("/{departmentId}/users/{userId}")
    public ApiResponseDTO<String> bindUser(
            @PathVariable Long departmentId,
            @PathVariable Long userId,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments/{departmentId}/users/{userId}");
        organizationAppService.bindUser(departmentId, userId);
        return ApiResponseDTO.success("bound");
    }

    @GetMapping("/{departmentId}/users")
    public ApiResponseDTO<List<Long>> queryDepartmentUsers(
            @PathVariable Long departmentId,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments/{departmentId}/users");
        return ApiResponseDTO.success(organizationAppService.queryDepartmentUsers(departmentId));
    }

    @PostMapping("/{departmentId}/roles")
    public ApiResponseDTO<String> bindRole(
            @PathVariable Long departmentId,
            @RequestParam String roleCode,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments/{departmentId}/roles");
        organizationAppService.bindRole(departmentId, roleCode);
        return ApiResponseDTO.success("bound");
    }

    @GetMapping("/{departmentId}/roles")
    public ApiResponseDTO<List<String>> queryDepartmentRoles(
            @PathVariable Long departmentId,
            HttpServletResponse response) {
        LegacyApiDeprecationSupport.markDeprecated(response, "/api/admin/org/departments/{departmentId}/roles");
        return ApiResponseDTO.success(organizationAppService.queryDepartmentRoles(departmentId));
    }
}


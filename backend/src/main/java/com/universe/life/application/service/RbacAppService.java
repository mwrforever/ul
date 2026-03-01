package com.universe.life.application.service;

import com.universe.life.domain.entity.PermissionEntity;
import com.universe.life.domain.entity.RoleEntity;
import com.universe.life.domain.entity.RolePermissionRelEntity;
import com.universe.life.domain.entity.UserRoleRelEntity;
import com.universe.life.domain.repository.PermissionRepository;
import com.universe.life.domain.repository.RolePermissionRelRepository;
import com.universe.life.domain.repository.RoleRepository;
import com.universe.life.domain.repository.UserRoleRelRepository;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class RbacAppService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRoleRelRepository userRoleRelRepository;
    private final RolePermissionRelRepository rolePermissionRelRepository;

    public RbacAppService(
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            UserRoleRelRepository userRoleRelRepository,
            RolePermissionRelRepository rolePermissionRelRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRoleRelRepository = userRoleRelRepository;
        this.rolePermissionRelRepository = rolePermissionRelRepository;
    }

    public List<String> queryRoleCodes(Long userId) {
        List<UserRoleRelEntity> userRoleRels = userRoleRelRepository.queryByUserId(userId);
        if (userRoleRels.isEmpty()) {
            return List.of();
        }
        List<Long> roleIds = new ArrayList<>(userRoleRels.size());
        for (UserRoleRelEntity item : userRoleRels) {
            roleIds.add(item.getRoleId());
        }
        List<RoleEntity> roles = roleRepository.queryByIds(roleIds);
        Set<String> roleCodes = new LinkedHashSet<>();
        for (RoleEntity role : roles) {
            roleCodes.add(role.getRoleCode());
        }
        return new ArrayList<>(roleCodes);
    }

    public List<String> queryPermissionCodes(Long userId) {
        List<UserRoleRelEntity> userRoleRels = userRoleRelRepository.queryByUserId(userId);
        if (userRoleRels.isEmpty()) {
            return List.of();
        }
        List<Long> roleIds = new ArrayList<>(userRoleRels.size());
        for (UserRoleRelEntity item : userRoleRels) {
            roleIds.add(item.getRoleId());
        }
        List<RolePermissionRelEntity> rels = rolePermissionRelRepository.queryByRoleIds(roleIds);
        if (rels.isEmpty()) {
            return List.of();
        }
        List<Long> permissionIds = new ArrayList<>(rels.size());
        for (RolePermissionRelEntity item : rels) {
            permissionIds.add(item.getPermissionId());
        }
        List<PermissionEntity> permissions = permissionRepository.queryByIds(permissionIds);
        Set<String> permissionCodes = new LinkedHashSet<>();
        for (PermissionEntity permission : permissions) {
            permissionCodes.add(permission.getPermissionCode());
        }
        return new ArrayList<>(permissionCodes);
    }

    public boolean hasPermission(Long userId, String permissionCode) {
        if (userId == null || permissionCode == null || permissionCode.isBlank()) {
            return false;
        }
        return queryPermissionCodes(userId).contains(permissionCode);
    }
}


package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.DepartmentEntity;
import com.universe.life.domain.entity.DepartmentRoleRelEntity;
import com.universe.life.domain.entity.DepartmentUserRelEntity;
import com.universe.life.domain.repository.DepartmentRepository;
import com.universe.life.domain.repository.DepartmentRoleRelRepository;
import com.universe.life.domain.repository.DepartmentUserRelRepository;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.interfaces.rest.dto.DepartmentCreateDTO;
import com.universe.life.interfaces.rest.dto.DepartmentTreeDTO;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class OrganizationAppService {

    private final DepartmentRepository departmentRepository;
    private final DepartmentUserRelRepository departmentUserRelRepository;
    private final DepartmentRoleRelRepository departmentRoleRelRepository;
    private final UserRepository userRepository;

    public OrganizationAppService(
            DepartmentRepository departmentRepository,
            DepartmentUserRelRepository departmentUserRelRepository,
            DepartmentRoleRelRepository departmentRoleRelRepository,
            UserRepository userRepository) {
        this.departmentRepository = departmentRepository;
        this.departmentUserRelRepository = departmentUserRelRepository;
        this.departmentRoleRelRepository = departmentRoleRelRepository;
        this.userRepository = userRepository;
    }

    public Long createDepartment(DepartmentCreateDTO departmentCreateDTO) {
        Long parentId = departmentCreateDTO.getParentId();
        if (parentId != 0L && departmentRepository.findById(parentId).isEmpty()) {
            throw new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.PARENT_DEPARTMENT_NOT_FOUND);
        }
        Long leaderUserId = departmentCreateDTO.getLeaderUserId();
        if (leaderUserId != null && userRepository.findById(leaderUserId).isEmpty()) {
            throw new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.LEADER_USER_NOT_FOUND);
        }
        DepartmentEntity departmentEntity = new DepartmentEntity();
        departmentEntity.setParentId(parentId);
        departmentEntity.setDepartmentName(departmentCreateDTO.getDepartmentName());
        departmentEntity.setLeaderUserId(leaderUserId);
        departmentEntity.setSortNo(departmentCreateDTO.getSortNo() == null ? 0 : departmentCreateDTO.getSortNo());
        departmentEntity.setCreateTime(LocalDateTime.now());
        departmentEntity.setUpdateTime(LocalDateTime.now());
        departmentEntity.setDeleted(0);
        departmentEntity.setVersion(0);
        return departmentRepository.saveDepartment(departmentEntity).getId();
    }

    public List<DepartmentTreeDTO> queryDepartmentTree() {
        List<DepartmentEntity> all = departmentRepository.queryAll();
        Map<Long, DepartmentTreeDTO> nodeMap = new HashMap<>(all.size() * 2 + 1);
        for (DepartmentEntity item : all) {
            DepartmentTreeDTO node = new DepartmentTreeDTO();
            node.setId(item.getId());
            node.setParentId(item.getParentId());
            node.setDepartmentName(item.getDepartmentName());
            node.setLeaderUserId(item.getLeaderUserId());
            node.setSortNo(item.getSortNo());
            nodeMap.put(item.getId(), node);
        }
        List<DepartmentTreeDTO> roots = new ArrayList<>();
        for (DepartmentTreeDTO node : nodeMap.values()) {
            if (node.getParentId() == null || node.getParentId() == 0L) {
                roots.add(node);
                continue;
            }
            DepartmentTreeDTO parent = nodeMap.get(node.getParentId());
            if (parent == null) {
                roots.add(node);
                continue;
            }
            parent.getChildren().add(node);
        }
        return roots;
    }

    public void bindUser(Long departmentId, Long userId) {
        DepartmentEntity departmentEntity = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.DEPARTMENT_NOT_FOUND));
        if (userRepository.findById(userId).isEmpty()) {
            throw new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.USER_NOT_FOUND);
        }
        if (departmentUserRelRepository.findByDepartmentIdAndUserId(departmentId, userId).isPresent()) {
            return;
        }
        DepartmentUserRelEntity entity = new DepartmentUserRelEntity();
        entity.setDepartmentId(departmentEntity.getId());
        entity.setUserId(userId);
        entity.setCreateTime(LocalDateTime.now());
        entity.setUpdateTime(LocalDateTime.now());
        entity.setDeleted(0);
        entity.setVersion(0);
        departmentUserRelRepository.saveDepartmentUserRel(entity);
    }

    public List<Long> queryDepartmentUsers(Long departmentId) {
        departmentRepository.findById(departmentId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.DEPARTMENT_NOT_FOUND));
        List<DepartmentUserRelEntity> list = departmentUserRelRepository.queryByDepartmentId(departmentId);
        List<Long> result = new ArrayList<>(list.size());
        for (DepartmentUserRelEntity item : list) {
            result.add(item.getUserId());
        }
        return result;
    }

    public void bindRole(Long departmentId, String roleCode) {
        DepartmentEntity departmentEntity = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.DEPARTMENT_NOT_FOUND));
        if (departmentRoleRelRepository.findByDepartmentIdAndRoleCode(departmentId, roleCode).isPresent()) {
            return;
        }
        DepartmentRoleRelEntity entity = new DepartmentRoleRelEntity();
        entity.setDepartmentId(departmentEntity.getId());
        entity.setRoleCode(roleCode);
        entity.setCreateTime(LocalDateTime.now());
        entity.setUpdateTime(LocalDateTime.now());
        entity.setDeleted(0);
        entity.setVersion(0);
        departmentRoleRelRepository.saveDepartmentRoleRel(entity);
    }

    public List<String> queryDepartmentRoles(Long departmentId) {
        departmentRepository.findById(departmentId).orElseThrow(() -> new BizException(404, com.universe.life.common.exception.ErrorMessageConstants.DEPARTMENT_NOT_FOUND));
        List<DepartmentRoleRelEntity> list = departmentRoleRelRepository.queryByDepartmentId(departmentId);
        List<String> result = new ArrayList<>(list.size());
        for (DepartmentRoleRelEntity item : list) {
            result.add(item.getRoleCode());
        }
        return result;
    }
}



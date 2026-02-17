package com.universe.life.application.service;

import com.universe.life.interfaces.rest.dto.DepartmentCreateDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrganizationAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Autowired
    private OrganizationAppService organizationAppService;

    @Test
    void orgFlowShouldSuccess() {
        UserRegisterDTO leader = new UserRegisterDTO();
        leader.setUsername("org_leader_01");
        leader.setPassword("Pass123456");
        leader.setEmail("org_leader_01@example.com");
        leader.setPhone("13800000401");
        Long leaderId = userAppService.registerUser(leader);

        UserRegisterDTO member = new UserRegisterDTO();
        member.setUsername("org_member_01");
        member.setPassword("Pass123456");
        member.setEmail("org_member_01@example.com");
        member.setPhone("13800000402");
        Long memberId = userAppService.registerUser(member);

        DepartmentCreateDTO root = new DepartmentCreateDTO();
        root.setParentId(0L);
        root.setDepartmentName("Headquarters");
        root.setLeaderUserId(leaderId);
        root.setSortNo(1);
        Long rootId = organizationAppService.createDepartment(root);
        Assertions.assertNotNull(rootId);

        DepartmentCreateDTO child = new DepartmentCreateDTO();
        child.setParentId(rootId);
        child.setDepartmentName("Engineering");
        child.setLeaderUserId(leaderId);
        child.setSortNo(1);
        Long childId = organizationAppService.createDepartment(child);
        Assertions.assertNotNull(childId);

        organizationAppService.bindUser(childId, memberId);
        var userList = organizationAppService.queryDepartmentUsers(childId);
        Assertions.assertTrue(userList.contains(memberId));

        organizationAppService.bindRole(childId, "AUDITOR");
        var roleList = organizationAppService.queryDepartmentRoles(childId);
        Assertions.assertTrue(roleList.contains("AUDITOR"));

        var tree = organizationAppService.queryDepartmentTree();
        Assertions.assertFalse(tree.isEmpty());
    }
}

package com.universe.life.interfaces.rest.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class DepartmentTreeDTO {

    private Long id;
    private Long parentId;
    private String departmentName;
    private Long leaderUserId;
    private Integer sortNo;
    private List<DepartmentTreeDTO> children = new ArrayList<>(8);

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public Long getLeaderUserId() { return leaderUserId; }
    public void setLeaderUserId(Long leaderUserId) { this.leaderUserId = leaderUserId; }
    public Integer getSortNo() { return sortNo; }
    public void setSortNo(Integer sortNo) { this.sortNo = sortNo; }
    public List<DepartmentTreeDTO> getChildren() { return children; }
    public void setChildren(List<DepartmentTreeDTO> children) { this.children = children; }

    @Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof DepartmentTreeDTO that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "DepartmentTreeDTO{id=" + id + ", departmentName='" + departmentName + "'}";
    }
}

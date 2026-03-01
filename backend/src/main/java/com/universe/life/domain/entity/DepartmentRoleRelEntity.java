package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DepartmentRoleRelEntity {

    private Long id;
    private Long departmentId;
    private String roleCode;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof DepartmentRoleRelEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "DepartmentRoleRelEntity{id=" + id + ", departmentId=" + departmentId + ", roleCode='" + roleCode + "'}";
    }
}


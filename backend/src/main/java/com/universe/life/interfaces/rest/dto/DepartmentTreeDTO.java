package com.universe.life.interfaces.rest.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DepartmentTreeDTO {

    private Long id;
    private Long parentId;
    private String departmentName;
    private Long leaderUserId;
    private Integer sortNo;
    private List<DepartmentTreeDTO> children = new ArrayList<>(8);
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


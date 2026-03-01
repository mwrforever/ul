package com.universe.life.interfaces.rest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DepartmentCreateDTO {
    @NotNull
    private Long parentId;
    @NotBlank
    private String departmentName;
    private Long leaderUserId;
    private Integer sortNo;
}


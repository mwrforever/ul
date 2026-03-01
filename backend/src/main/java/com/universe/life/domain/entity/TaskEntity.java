package com.universe.life.domain.entity;

import com.universe.life.domain.enums.TaskStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskEntity {

    private Long id;
    private Long publisherUserId;
    private String title;
    private String description;
    private String category;
    private BigDecimal rewardAmount;
    private BigDecimal depositAmount;
    private LocalDateTime deadline;
    private Integer maxApplyCount;
    private Integer currentApplyCount;
    private TaskStatus status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof TaskEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "TaskEntity{id=" + id + ", title='" + title + "', status=" + status + "}";
    }
}


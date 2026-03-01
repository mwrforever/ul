package com.universe.life.domain.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserEntity {

    private Long id;
    private String username;
    private String passwordHash;
    private String email;
    private String phone;
    private String wechatOpenId;
    private String payPasswordHash;
    private String avatarUrl;
    private Integer creditScore;
    private BigDecimal balanceAmount;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
    private Integer version;
@Override
    public boolean equals(Object o) {
        if (this == o) { return true; }
        if (!(o instanceof UserEntity that)) { return false; }
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "UserEntity{id=" + id + ", username='" + username + "', email='" + email + "', avatarUrl='" + avatarUrl + "'}";
    }
}


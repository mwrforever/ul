package com.universe.life.infrastructure.security;

import lombok.Data;

import java.io.Serializable;

/**
 * 用户详情对象
 * 用于在JWT认证后存储用户信息，供Controller使用
 */
@Data
public class UserDetails implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 用户名
     */
    private String username;

    /**
     * 昵称
     */
    private String nickname;

    /**
     * 邮箱
     */
    private String email;

    /**
     * 手机号
     */
    private String phone;

    /**
     * 头像
     */
    private String avatar;

    /**
     * 状态
     */
    private Integer status;

    /**
     * 信用分
     */
    private Integer creditScore;

    /**
     * 角色
     */
    private String role;

    public UserDetails() {
    }

    public UserDetails(Long userId, String username, String nickname, String email, 
                       String phone, String avatar, Integer status, Integer creditScore, String role) {
        this.userId = userId;
        this.username = username;
        this.nickname = nickname;
        this.email = email;
        this.phone = phone;
        this.avatar = avatar;
        this.status = status;
        this.creditScore = creditScore;
        this.role = role;
    }
}

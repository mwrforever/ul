package com.universe.life.infrastructure.filter;

import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.security.UserDetails;
import com.universe.life.infrastructure.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * JWT认证过滤器
 * 从请求中提取JWT token，验证并设置用户认证信息
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            String token = getTokenFromRequest(request);
            if (StringUtils.hasText(token) && jwtUtil.validateToken(token)) {
                if (jwtUtil.isAccessToken(token)) {
                    Long userId = jwtUtil.getUserIdFromToken(token);
                    
                    // 查询用户信息
                    UserEntity userEntity = userRepository.findById(userId).orElse(null);
                    if (userEntity != null) {
                        // 创建UserDetails对象
                        UserDetails userDetails = new UserDetails();
                        userDetails.setUserId(userEntity.getId());
                        userDetails.setUsername(userEntity.getUsername());
                        userDetails.setNickname(userEntity.getNickname());
                        userDetails.setEmail(userEntity.getEmail());
                        userDetails.setPhone(userEntity.getPhone());
                        userDetails.setAvatar(userEntity.getAvatar());
                        userDetails.setStatus(userEntity.getStatus());
                        userDetails.setCreditScore(userEntity.getCreditScore());
                        userDetails.setRole("ROLE_USER"); // 默认角色，后续可从数据库查询
                        
                        // 将UserDetails设置到request attribute中，供Controller使用
                        request.setAttribute("userDetails", userDetails);
                        request.setAttribute("userId", userId); // 保留userId以便兼容旧代码
                        
                        // 设置Spring Security认证
                        UsernamePasswordAuthenticationToken authentication =
                                new UsernamePasswordAuthenticationToken(
                                        userDetails,
                                        null,
                                        Collections.singletonList(new SimpleGrantedAuthority(userDetails.getRole()))
                                );
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        
                        log.debug("用户认证成功: {}", userEntity.getUsername());
                    } else {
                        log.warn("用户不存在: userId={}", userId);
                    }
                }
            }
        } catch (Exception e) {
            log.error("JWT认证失败: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    /**
     * 从请求头中提取token
     */
    private String getTokenFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}

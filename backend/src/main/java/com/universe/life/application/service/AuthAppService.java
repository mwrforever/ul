package com.universe.life.application.service;

import com.universe.life.application.dto.AuthTokensDTO;
import com.universe.life.application.dto.UserLoginDTO;
import com.universe.life.application.dto.UserRegisterDTO;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.exception.BusinessException;
import com.universe.life.infrastructure.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthAppService {

    private static final String LOGIN_FAIL_COUNT_KEY = "login:fail:count:";
    private static final int MAX_LOGIN_FAIL_COUNT = 5;
    private static final int LOGIN_LOCK_TIME = 300;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RedisTemplate<String, Object> redisTemplate;

    @Transactional
    public AuthTokensDTO register(UserRegisterDTO registerDTO) {
        if (userRepository.existsByUsername(registerDTO.getUsername())) {
            throw new BusinessException(400, "用户名已存在");
        }

        if (registerDTO.getPhone() != null && userRepository.existsByPhone(registerDTO.getPhone())) {
            throw new BusinessException(400, "手机号已被注册");
        }

        if (registerDTO.getEmail() != null && userRepository.existsByEmail(registerDTO.getEmail())) {
            throw new BusinessException(400, "邮箱已被注册");
        }

        UserEntity userEntity = new UserEntity();
        userEntity.setUsername(registerDTO.getUsername());
        userEntity.setPassword(passwordEncoder.encode(registerDTO.getPassword()));
        userEntity.setNickname(registerDTO.getNickname() != null ? registerDTO.getNickname() : registerDTO.getUsername());
        userEntity.setPhone(registerDTO.getPhone());
        userEntity.setEmail(registerDTO.getEmail());
        userEntity.setStatus(1);
        userEntity.setCreditScore(100);

        userEntity = userRepository.save(userEntity);
        log.info("用户注册成功: {}", userEntity.getUsername());

        return generateAuthTokens(userEntity);
    }

    public AuthTokensDTO login(UserLoginDTO loginDTO) {
        String lockKey = LOGIN_FAIL_COUNT_KEY + loginDTO.getUsername();
        Boolean isLocked = redisTemplate.hasKey(lockKey);
        if (Boolean.TRUE.equals(isLocked)) {
            throw new BusinessException(429, "登录失败次数过多，请5分钟后再试");
        }

        UserEntity userEntity = userRepository.findByUsername(loginDTO.getUsername())
                .orElseThrow(() -> new BusinessException(401, "用户名或密码错误"));

        if (!passwordEncoder.matches(loginDTO.getPassword(), userEntity.getPassword())) {
            incrementLoginFailCount(loginDTO.getUsername());
            throw new BusinessException(401, "用户名或密码错误");
        }

        if (userEntity.getStatus() != 1) {
            throw new BusinessException(403, "账号已被禁用");
        }

        redisTemplate.delete(lockKey);
        log.info("用户登录成功: {}", userEntity.getUsername());

        return generateAuthTokens(userEntity);
    }

    public AuthTokensDTO refreshToken(String refreshToken) {
        if (!jwtUtil.validateToken(refreshToken) || !jwtUtil.isRefreshToken(refreshToken)) {
            throw new BusinessException(401, "无效的刷新令牌");
        }

        Long userId = jwtUtil.getUserIdFromToken(refreshToken);
        UserEntity userEntity = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));

        return generateAuthTokens(userEntity);
    }

    public void logout(Long userId) {
        String tokenKey = "jwt:token:" + userId;
        redisTemplate.delete(tokenKey);
        log.info("用户登出: {}", userId);
    }

    private void incrementLoginFailCount(String username) {
        String key = LOGIN_FAIL_COUNT_KEY + username;
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            redisTemplate.expire(key, LOGIN_LOCK_TIME, TimeUnit.SECONDS);
        }
        if (count != null && count >= MAX_LOGIN_FAIL_COUNT) {
            redisTemplate.opsForValue().set(key, MAX_LOGIN_FAIL_COUNT, LOGIN_LOCK_TIME, TimeUnit.SECONDS);
            log.warn("用户 {} 登录失败次数过多，账号已被锁定", username);
        }
    }

    private AuthTokensDTO generateAuthTokens(UserEntity userEntity) {
        String accessToken = jwtUtil.generateAccessToken(userEntity.getId(), userEntity.getUsername());
        String refreshToken = jwtUtil.generateRefreshToken(userEntity.getId());

        return new AuthTokensDTO(accessToken, refreshToken, userEntity.getId(), userEntity.getUsername());
    }
}

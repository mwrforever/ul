package com.universe.life.application.service;

import com.universe.life.application.service.dto.UserTokenDTO;
import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.repository.AppealRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.infrastructure.security.JwtTokenProvider;
import com.universe.life.interfaces.rest.dto.UserChangePasswordDTO;
import com.universe.life.interfaces.rest.dto.UserDetailDTO;
import com.universe.life.interfaces.rest.dto.UserLoginDTO;
import com.universe.life.interfaces.rest.dto.UserProfileUpdateDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import com.universe.life.interfaces.rest.dto.UserResetPasswordDTO;
import com.universe.life.interfaces.rest.dto.UserTradeHistoryItemDTO;
import com.universe.life.interfaces.rest.dto.AuthEmailRegisterDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatBindRegisterDTO;
import io.jsonwebtoken.Claims;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.universe.life.interfaces.rest.dto.AuthWechatLoginDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatLoginResultDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatEmailBindDTO;
import com.universe.life.interfaces.rest.dto.AuthWechatOauthUrlDTO;

@Service
public class UserAppService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final AppealRepository appealRepository;
    private final RbacAppService rbacAppService;
    private final Map<String, Integer> loginFailCounter = new ConcurrentHashMap<>(16);
    private final Map<String, LocalDateTime> lockUntilMap = new ConcurrentHashMap<>(16);
    private final Map<String, LocalDateTime> revokedRefreshTokenMap = new ConcurrentHashMap<>(16);
    private final Map<String, WechatBindTicket> wechatBindTicketMap = new ConcurrentHashMap<>(16);
    private final Map<String, LocalDateTime> wechatOauthStateMap = new ConcurrentHashMap<>(16);
    private final CaptchaAppService captchaAppService;
    private final WechatOAuthService wechatOAuthService;

    public UserAppService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            AppealRepository appealRepository,
            CaptchaAppService captchaAppService,
            RbacAppService rbacAppService,
            WechatOAuthService wechatOAuthService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.appealRepository = appealRepository;
        this.captchaAppService = captchaAppService;
        this.rbacAppService = rbacAppService;
        this.wechatOAuthService = wechatOAuthService;
    }

    public Long registerUser(UserRegisterDTO userRegisterDTO) {
        return createUser(
                userRegisterDTO.getUsername(),
                userRegisterDTO.getPassword(),
                userRegisterDTO.getEmail(),
                userRegisterDTO.getPhone(),
                null).getId();
    }

    public Long registerByEmail(AuthEmailRegisterDTO registerDTO) {
        boolean verified = captchaAppService.verifyEmailCaptcha(registerDTO.getEmail(), registerDTO.getCaptchaCode());
        if (!verified) {
            throw new BizException(400, "captcha invalid");
        }
        String username = registerDTO.getUsername().trim();
        return createUser(
                username,
                registerDTO.getPassword(),
                registerDTO.getEmail(),
                registerDTO.getPhone(),
                null).getId();
    }

    public UserTokenDTO bindWechatAndLogin(AuthWechatBindRegisterDTO bindRegisterDTO) {
        boolean verified = captchaAppService.verifyEmailCaptcha(bindRegisterDTO.getEmail(), bindRegisterDTO.getCaptchaCode());
        if (!verified) {
            throw new BizException(400, "captcha invalid");
        }
        String wechatOpenId = resolveWechatOpenId(bindRegisterDTO);
        userRepository.findByWechatOpenId(wechatOpenId).ifPresent(existing -> {
            throw new BizException(400, "wechat already bound");
        });
        UserEntity userEntity = userRepository.findByEmail(bindRegisterDTO.getEmail())
                .orElseThrow(() -> new BizException(404, "email user not found"));
        userEntity.setWechatOpenId(wechatOpenId);
        userEntity.setUpdateTime(LocalDateTime.now());
        userRepository.saveUser(userEntity);
        return issueToken(userEntity);
    }

    public AuthWechatLoginResultDTO loginByWechat(AuthWechatLoginDTO loginDTO) {
        String wechatOpenId = resolveWechatOpenId(loginDTO);
        cleanupWechatBindTickets();
        UserEntity userEntity = userRepository.findByWechatOpenId(wechatOpenId).orElse(null);
        if (userEntity != null) {
            return new AuthWechatLoginResultDTO(true, null, issueToken(userEntity));
        }
        String bindTicket = UUID.randomUUID().toString();
        wechatBindTicketMap.put(bindTicket, new WechatBindTicket(wechatOpenId, LocalDateTime.now().plusMinutes(10)));
        return new AuthWechatLoginResultDTO(false, bindTicket, null);
    }

    public UserTokenDTO bindWechatByEmail(AuthWechatEmailBindDTO bindDTO) {
        cleanupWechatBindTickets();
        WechatBindTicket ticket = wechatBindTicketMap.get(bindDTO.getBindTicket());
        if (ticket == null || ticket.expireAt().isBefore(LocalDateTime.now())) {
            throw new BizException(400, "bind ticket invalid");
        }
        boolean verified = captchaAppService.verifyEmailCaptcha(bindDTO.getEmail(), bindDTO.getCaptchaCode());
        if (!verified) {
            throw new BizException(400, "captcha invalid");
        }
        userRepository.findByWechatOpenId(ticket.wechatOpenId()).ifPresent(existing -> {
            throw new BizException(400, "wechat already bound");
        });
        UserEntity userEntity = userRepository.findByEmail(bindDTO.getEmail()).orElse(null);
        if (userEntity == null) {
            String generatedPassword = "Wx@" + ThreadLocalRandom.current().nextInt(100000, 999999);
            userEntity = createUser(
                    buildUsernameFromEmail(bindDTO.getEmail()),
                    generatedPassword,
                    bindDTO.getEmail(),
                    null,
                    ticket.wechatOpenId());
        } else {
            userEntity.setWechatOpenId(ticket.wechatOpenId());
            userEntity.setUpdateTime(LocalDateTime.now());
            userRepository.saveUser(userEntity);
        }
        wechatBindTicketMap.remove(bindDTO.getBindTicket());
        return issueToken(userEntity);
    }

    public AuthWechatOauthUrlDTO createWechatOauthUrl(String redirectUri) {
        validateRedirectUri(redirectUri);
        cleanupWechatOauthStates();
        String state = UUID.randomUUID().toString().replace("-", "");
        wechatOauthStateMap.put(state, LocalDateTime.now().plusMinutes(5));
        String authorizeUrl = wechatOAuthService.buildAuthorizeUrl(redirectUri.trim(), state);
        return new AuthWechatOauthUrlDTO(authorizeUrl, state);
    }

    public boolean verifyWechatCallbackSignature(String signature, String timestamp, String nonce) {
        return wechatOAuthService.verifyCallbackSignature(signature, timestamp, nonce);
    }

    public UserTokenDTO loginUser(UserLoginDTO userLoginDTO) {
        String username = userLoginDTO.getUsername();
        LocalDateTime lockUntil = lockUntilMap.get(username);
        if (lockUntil != null && lockUntil.isAfter(LocalDateTime.now())) {
            throw new BizException(429, "account temporarily locked");
        }
        UserEntity userEntity = userRepository.findByUsername(username)
                .orElseThrow(() -> new BizException(401, "bad credentials"));
        if (!passwordEncoder.matches(userLoginDTO.getPassword(), userEntity.getPasswordHash())) {
            int failCount = loginFailCounter.getOrDefault(username, 0) + 1;
            loginFailCounter.put(username, failCount);
            if (failCount >= 5) {
                lockUntilMap.put(username, LocalDateTime.now().plusMinutes(5));
                loginFailCounter.put(username, 0);
            }
            throw new BizException(401, "bad credentials");
        }
        loginFailCounter.put(username, 0);
        return issueToken(userEntity);
    }

    public UserTokenDTO refreshAccessToken(String refreshToken) {
        cleanupRevokedRefreshToken();
        if (revokedRefreshTokenMap.containsKey(refreshToken)) {
            throw new BizException(401, "refresh token revoked");
        }
        Claims claims = jwtTokenProvider.parseToken(refreshToken);
        String tokenType = claims.get("type", String.class);
        if (!"refresh".equals(tokenType)) {
            throw new BizException(401, "invalid token type");
        }
        Long userId = Long.parseLong(claims.getSubject());
        String username = claims.get("username", String.class);
        List<String> roles = rbacAppService.queryRoleCodes(userId);
        List<String> permissions = rbacAppService.queryPermissionCodes(userId);
        String newAccessToken = jwtTokenProvider.createAccessToken(userId, username, roles, permissions);
        String newRefreshToken = jwtTokenProvider.createRefreshToken(userId, username);
        revokedRefreshTokenMap.put(
                refreshToken,
                claims.getExpiration().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
        return new UserTokenDTO(newAccessToken, newRefreshToken, userId, roles, permissions);
    }

    public void logout(String refreshToken) {
        Claims claims = jwtTokenProvider.parseToken(refreshToken);
        String tokenType = claims.get("type", String.class);
        if (!"refresh".equals(tokenType)) {
            throw new BizException(401, "invalid token type");
        }
        revokedRefreshTokenMap.put(
                refreshToken,
                claims.getExpiration().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime());
        cleanupRevokedRefreshToken();
    }

    public void resetPasswordByEmail(UserResetPasswordDTO userResetPasswordDTO) {
        boolean verified = captchaAppService.verifyEmailCaptcha(
                userResetPasswordDTO.getEmail(), userResetPasswordDTO.getCode());
        if (!verified) {
            throw new BizException(400, "captcha invalid");
        }
        UserEntity userEntity = userRepository.findByEmail(userResetPasswordDTO.getEmail())
                .orElseThrow(() -> new BizException(404, "user not found"));
        userEntity.setPasswordHash(passwordEncoder.encode(userResetPasswordDTO.getNewPassword()));
        userEntity.setUpdateTime(LocalDateTime.now());
        userRepository.saveUser(userEntity);
    }

    public void changePassword(UserChangePasswordDTO userChangePasswordDTO) {
        UserEntity userEntity = userRepository.findById(userChangePasswordDTO.getUserId())
                .orElseThrow(() -> new BizException(404, "user not found"));
        if (!passwordEncoder.matches(userChangePasswordDTO.getOldPassword(), userEntity.getPasswordHash())) {
            throw new BizException(400, "old password invalid");
        }
        userEntity.setPasswordHash(passwordEncoder.encode(userChangePasswordDTO.getNewPassword()));
        userEntity.setUpdateTime(LocalDateTime.now());
        userRepository.saveUser(userEntity);
    }

    public void updateUserProfile(UserProfileUpdateDTO userProfileUpdateDTO) {
        UserEntity userEntity = userRepository.findById(userProfileUpdateDTO.getUserId())
                .orElseThrow(() -> new BizException(404, "user not found"));
        if (userProfileUpdateDTO.getEmail() != null
                && !userProfileUpdateDTO.getEmail().equals(userEntity.getEmail())) {
            userRepository.findByEmail(userProfileUpdateDTO.getEmail()).ifPresent(existing -> {
                if (!existing.getId().equals(userEntity.getId())) {
                    throw new BizException(400, "email already exists");
                }
            });
            userEntity.setEmail(userProfileUpdateDTO.getEmail());
        }
        if (userProfileUpdateDTO.getPhone() != null) {
            userEntity.setPhone(userProfileUpdateDTO.getPhone());
        }
        if (userProfileUpdateDTO.getAvatarUrl() != null) {
            userEntity.setAvatarUrl(userProfileUpdateDTO.getAvatarUrl());
        }
        userEntity.setUpdateTime(LocalDateTime.now());
        userRepository.saveUser(userEntity);
    }

    public UserDetailDTO queryUserDetail(Long userId, int tradeLimit) {
        UserEntity userEntity = userRepository.findById(userId)
                .orElseThrow(() -> new BizException(404, "user not found"));
        int completedOrderCount = 0;
        List<OrderEntity> orderList = orderRepository.queryByUserId(userId);
        for (OrderEntity orderEntity : orderList) {
            if (OrderStatus.COMPLETED == orderEntity.getStatus()) {
                completedOrderCount++;
            }
        }
        int appealCount = appealRepository.queryByApplicantUserId(userId).size();
        List<UserTradeHistoryItemDTO> tradeHistory = buildTradeHistory(userId, tradeLimit);
        String evaluationSummary = completedOrderCount > 0
                ? "Completed " + completedOrderCount + " orders, evaluation module is placeholder data now."
                : "No evaluations yet.";
        return new UserDetailDTO(
                userEntity.getId(),
                userEntity.getUsername(),
                userEntity.getEmail(),
                userEntity.getPhone(),
                userEntity.getAvatarUrl(),
                userEntity.getCreditScore(),
                completedOrderCount,
                appealCount,
                evaluationSummary,
                tradeHistory);
    }

    private List<UserTradeHistoryItemDTO> buildTradeHistory(Long userId, int tradeLimit) {
        List<PaymentRecordEntity> paymentList = paymentRepository.queryByUserId(userId);
        paymentList.sort(Comparator.comparing(
                PaymentRecordEntity::getCreateTime,
                Comparator.nullsLast(Comparator.reverseOrder())));
        int safeLimit = Math.max(1, tradeLimit);
        int size = Math.min(safeLimit, paymentList.size());
        List<UserTradeHistoryItemDTO> result = new ArrayList<>(size);
        for (int i = 0; i < size; i++) {
            PaymentRecordEntity item = paymentList.get(i);
            result.add(new UserTradeHistoryItemDTO(
                    item.getId(),
                    item.getOrderId(),
                    item.getPaymentType(),
                    item.getAmount(),
                    item.getStatus(),
                    item.getCreateTime()));
        }
        return result;
    }

    private void cleanupRevokedRefreshToken() {
        LocalDateTime now = LocalDateTime.now();
        revokedRefreshTokenMap.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }

    private void cleanupWechatBindTickets() {
        LocalDateTime now = LocalDateTime.now();
        wechatBindTicketMap.entrySet().removeIf(entry -> entry.getValue().expireAt().isBefore(now));
    }

    private void cleanupWechatOauthStates() {
        LocalDateTime now = LocalDateTime.now();
        wechatOauthStateMap.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }

    private UserTokenDTO issueToken(UserEntity userEntity) {
        List<String> roles = rbacAppService.queryRoleCodes(userEntity.getId());
        List<String> permissions = rbacAppService.queryPermissionCodes(userEntity.getId());
        String accessToken = jwtTokenProvider.createAccessToken(
                userEntity.getId(),
                userEntity.getUsername(),
                roles,
                permissions);
        String refreshToken = jwtTokenProvider.createRefreshToken(userEntity.getId(), userEntity.getUsername());
        return new UserTokenDTO(accessToken, refreshToken, userEntity.getId(), roles, permissions);
    }

    private UserEntity createUser(
            String username,
            String password,
            String email,
            String phone,
            String wechatOpenId) {
        userRepository.findByUsername(username).ifPresent(user -> {
            throw new BizException(400, "username already exists");
        });
        if (email != null && !email.isBlank()) {
            userRepository.findByEmail(email).ifPresent(user -> {
                throw new BizException(400, "email already exists");
            });
        }
        if (wechatOpenId != null && !wechatOpenId.isBlank()) {
            userRepository.findByWechatOpenId(wechatOpenId).ifPresent(user -> {
                throw new BizException(400, "wechat already bound");
            });
        }
        UserEntity userEntity = new UserEntity();
        userEntity.setUsername(username);
        userEntity.setPasswordHash(passwordEncoder.encode(password));
        userEntity.setEmail(email);
        userEntity.setPhone(phone);
        userEntity.setWechatOpenId(wechatOpenId);
        userEntity.setCreditScore(100);
        userEntity.setCreateTime(LocalDateTime.now());
        userEntity.setUpdateTime(LocalDateTime.now());
        userEntity.setDeleted(0);
        userEntity.setVersion(0);
        return userRepository.saveUser(userEntity);
    }

    private String buildUsernameFromEmail(String email) {
        String prefix = email;
        int index = email.indexOf('@');
        if (index > 0) {
            prefix = email.substring(0, index);
        }
        String normalized = prefix.replaceAll("[^a-zA-Z0-9_]", "").toLowerCase(Locale.ROOT);
        if (normalized.isBlank()) {
            normalized = "user";
        }
        String candidate = normalized;
        int suffix = 1;
        while (userRepository.findByUsername(candidate).isPresent()) {
            candidate = normalized + "_" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String resolveWechatOpenId(AuthWechatBindRegisterDTO bindRegisterDTO) {
        if (bindRegisterDTO.getWechatOpenId() != null && !bindRegisterDTO.getWechatOpenId().isBlank()) {
            return bindRegisterDTO.getWechatOpenId().trim();
        }
        if (bindRegisterDTO.getWechatAuthCode() != null && !bindRegisterDTO.getWechatAuthCode().isBlank()) {
            return wechatOAuthService.exchangeCodeForOpenId(bindRegisterDTO.getWechatAuthCode().trim());
        }
        throw new BizException(400, "wechat auth required");
    }

    private String resolveWechatOpenId(AuthWechatLoginDTO loginDTO) {
        cleanupWechatOauthStates();
        LocalDateTime expireAt = wechatOauthStateMap.remove(loginDTO.getState().trim());
        if (expireAt == null || expireAt.isBefore(LocalDateTime.now())) {
            throw new BizException(400, "wechat state invalid");
        }
        return wechatOAuthService.exchangeCodeForOpenId(loginDTO.getWechatAuthCode().trim());
    }

    private void validateRedirectUri(String redirectUri) {
        if (redirectUri == null || redirectUri.isBlank()) {
            throw new BizException(400, "redirect uri required");
        }
        String value = redirectUri.trim().toLowerCase(Locale.ROOT);
        if (!value.startsWith("https://") && !value.startsWith("http://")) {
            throw new BizException(400, "redirect uri invalid");
        }
    }

    private record WechatBindTicket(String wechatOpenId, LocalDateTime expireAt) {
    }
}

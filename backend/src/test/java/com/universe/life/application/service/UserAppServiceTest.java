package com.universe.life.application.service;

import com.universe.life.common.exception.BizException;
import com.universe.life.interfaces.rest.dto.UserChangePasswordDTO;
import com.universe.life.interfaces.rest.dto.UserLoginDTO;
import com.universe.life.interfaces.rest.dto.UserProfileUpdateDTO;
import com.universe.life.interfaces.rest.dto.UserRegisterDTO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class UserAppServiceTest {

    @Autowired
    private UserAppService userAppService;

    @Test
    void registerAndLoginShouldSuccess() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_a");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_a@example.com");
        registerDTO.setPhone("13800000001");
        Long userId = userAppService.registerUser(registerDTO);
        Assertions.assertNotNull(userId);

        UserLoginDTO loginDTO = new UserLoginDTO();
        loginDTO.setUsername("user_test_a");
        loginDTO.setPassword("Pass123456");
        var tokenDTO = userAppService.loginUser(loginDTO);
        Assertions.assertNotNull(tokenDTO.accessToken());
        Assertions.assertNotNull(tokenDTO.refreshToken());

        var refreshed = userAppService.refreshAccessToken(tokenDTO.refreshToken());
        Assertions.assertNotNull(refreshed.accessToken());
        Assertions.assertNotNull(refreshed.refreshToken());
    }

    @Test
    void loginFailFiveTimesShouldLockAccount() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_b");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_b@example.com");
        registerDTO.setPhone("13800000002");
        userAppService.registerUser(registerDTO);

        for (int i = 0; i < 5; i++) {
            UserLoginDTO loginDTO = new UserLoginDTO();
            loginDTO.setUsername("user_test_b");
            loginDTO.setPassword("wrong_password");
            BizException exception = Assertions.assertThrows(BizException.class, () -> userAppService.loginUser(loginDTO));
            Assertions.assertEquals(401, exception.getCode());
        }

        UserLoginDTO lockCheckDTO = new UserLoginDTO();
        lockCheckDTO.setUsername("user_test_b");
        lockCheckDTO.setPassword("wrong_password");
        BizException lockException = Assertions.assertThrows(BizException.class, () -> userAppService.loginUser(lockCheckDTO));
        Assertions.assertEquals(429, lockException.getCode());
    }

    @Test
    void logoutShouldRevokeRefreshToken() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_c");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_c@example.com");
        registerDTO.setPhone("13800000003");
        userAppService.registerUser(registerDTO);

        UserLoginDTO loginDTO = new UserLoginDTO();
        loginDTO.setUsername("user_test_c");
        loginDTO.setPassword("Pass123456");
        var tokenDTO = userAppService.loginUser(loginDTO);

        userAppService.logout(tokenDTO.refreshToken());
        BizException exception = Assertions.assertThrows(
                BizException.class, () -> userAppService.refreshAccessToken(tokenDTO.refreshToken()));
        Assertions.assertEquals(401, exception.getCode());
    }

    @Test
    void changePasswordShouldRequireOldPasswordAndAffectNextLogin() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_d");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_d@example.com");
        registerDTO.setPhone("13800000004");
        Long userId = userAppService.registerUser(registerDTO);

        UserChangePasswordDTO changePasswordDTO = new UserChangePasswordDTO();
        changePasswordDTO.setUserId(userId);
        changePasswordDTO.setOldPassword("Pass123456");
        changePasswordDTO.setNewPassword("Pass654321");
        userAppService.changePassword(changePasswordDTO);

        UserLoginDTO oldLoginDTO = new UserLoginDTO();
        oldLoginDTO.setUsername("user_test_d");
        oldLoginDTO.setPassword("Pass123456");
        Assertions.assertThrows(BizException.class, () -> userAppService.loginUser(oldLoginDTO));

        UserLoginDTO newLoginDTO = new UserLoginDTO();
        newLoginDTO.setUsername("user_test_d");
        newLoginDTO.setPassword("Pass654321");
        var tokenDTO = userAppService.loginUser(newLoginDTO);
        Assertions.assertNotNull(tokenDTO.accessToken());
    }

    @Test
    void queryUserDetailShouldReturnAggregateData() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_e");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_e@example.com");
        registerDTO.setPhone("13800000005");
        Long userId = userAppService.registerUser(registerDTO);

        var detail = userAppService.queryUserDetail(userId, 10);
        Assertions.assertEquals(userId, detail.userId());
        Assertions.assertEquals("user_test_e", detail.username());
        Assertions.assertNotNull(detail.creditScore());
        Assertions.assertNotNull(detail.tradeHistory());
    }

    @Test
    void updateUserProfileShouldPersistEmailPhoneAndAvatar() {
        UserRegisterDTO registerDTO = new UserRegisterDTO();
        registerDTO.setUsername("user_test_f");
        registerDTO.setPassword("Pass123456");
        registerDTO.setEmail("user_test_f@example.com");
        registerDTO.setPhone("13800000006");
        Long userId = userAppService.registerUser(registerDTO);

        UserProfileUpdateDTO updateDTO = new UserProfileUpdateDTO();
        updateDTO.setUserId(userId);
        updateDTO.setEmail("user_test_f_new@example.com");
        updateDTO.setPhone("13900000006");
        updateDTO.setAvatarUrl("https://demo.example/avatar/user_test_f.png");
        userAppService.updateUserProfile(updateDTO);

        var detail = userAppService.queryUserDetail(userId, 10);
        Assertions.assertEquals("user_test_f_new@example.com", detail.email());
        Assertions.assertEquals("13900000006", detail.phone());
        Assertions.assertEquals("https://demo.example/avatar/user_test_f.png", detail.avatarUrl());
    }
}

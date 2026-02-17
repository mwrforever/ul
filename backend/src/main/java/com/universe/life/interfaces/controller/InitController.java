package com.universe.life.interfaces.controller;

import com.universe.life.domain.entity.UserEntity;
import com.universe.life.domain.repository.UserRepository;
import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/init")
@RequiredArgsConstructor
public class InitController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/users")
    public Result<String> initUsers() {
        // 查找或创建admin用户
        UserEntity admin = userRepository.findByUsername("admin")
            .orElse(null);
        
        if (admin == null) {
            // 创建新用户
            UserEntity newAdmin = new UserEntity();
            newAdmin.setUsername("admin");
            newAdmin.setPassword(passwordEncoder.encode("admin123"));
            newAdmin.setNickname("系统管理员");
            newAdmin.setEmail("admin@universe.life");
            newAdmin.setPhone("13800138000");
            newAdmin.setStatus(1);
            newAdmin.setCreditScore(100);
            userRepository.save(newAdmin);
        } else {
            // 更新现有用户密码
            admin.setPassword(passwordEncoder.encode("admin123"));
            userRepository.update(admin);
        }

        // 查找或创建user用户
        UserEntity user = userRepository.findByUsername("user")
            .orElse(null);
            
        if (user == null) {
            // 创建新用户
            UserEntity newUser = new UserEntity();
            newUser.setUsername("user");
            newUser.setPassword(passwordEncoder.encode("user123"));
            newUser.setNickname("测试用户");
            newUser.setEmail("user@universe.life");
            newUser.setPhone("13800138001");
            newUser.setStatus(1);
            newUser.setCreditScore(100);
            userRepository.save(newUser);
        } else {
            // 更新现有用户密码
            user.setPassword(passwordEncoder.encode("user123"));
            userRepository.update(user);
        }

        return Result.success("用户初始化成功，admin密码: admin123, user密码: user123");
    }
}

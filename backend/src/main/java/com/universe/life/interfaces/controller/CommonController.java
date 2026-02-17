package com.universe.life.interfaces.controller;

import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/common")
@RequiredArgsConstructor
public class CommonController {

    @GetMapping("/captcha/send")
    public Result<Map<String, String>> sendCaptcha(@RequestParam String target, @RequestParam String type) {
        String code = String.valueOf((int) ((Math.random() * 9 + 1) * 100000));
        Map<String, String> result = new HashMap<>();
        result.put("code", code);
        result.put("message", "验证码已发送");
        return Result.success(result);
    }

    @PostMapping("/upload")
    public Result<Map<String, String>> upload() {
        Map<String, String> result = new HashMap<>();
        result.put("url", "https://example.com/files/" + UUID.randomUUID());
        result.put("fileName", "file");
        return Result.success(result);
    }
}

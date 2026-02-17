package com.universe.life.interfaces.controller;

import com.universe.life.application.dto.FavoriteDTO;
import com.universe.life.application.service.FavoriteAppService;
import com.universe.life.infrastructure.security.UserDetails;
import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 收藏控制器
 * 遵循阿里云DDD规范：接口层接收请求、参数校验、返回响应
 */
@Slf4j
@RestController
@RequestMapping("/api/favorite")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteAppService favoriteAppService;

    /**
     * 从UserDetails中获取用户ID
     */
    private Long getUserIdFromUserDetails(UserDetails userDetails) {
        if (userDetails == null) {
            log.error("UserDetails is null");
            throw new RuntimeException("用户未登录");
        }
        return userDetails.getUserId();
    }

    /**
     * 添加收藏
     *
     * @param taskId      任务ID
     * @param userDetails 当前用户详情（从JWT解析）
     * @return 收藏信息
     */
    @PostMapping("/{taskId}")
    public Result<FavoriteDTO> addFavorite(
            @PathVariable Long taskId,
            @RequestAttribute("userDetails") UserDetails userDetails) {
        Long userId = getUserIdFromUserDetails(userDetails);
        log.info("用户 {} 添加收藏，任务ID: {}", userId, taskId);
        return Result.success(favoriteAppService.addFavorite(userId, taskId));
    }

    /**
     * 取消收藏
     *
     * @param taskId      任务ID
     * @param userDetails 当前用户详情
     * @return 操作结果
     */
    @DeleteMapping("/{taskId}")
    public Result<Void> removeFavorite(
            @PathVariable Long taskId,
            @RequestAttribute("userDetails") UserDetails userDetails) {
        Long userId = getUserIdFromUserDetails(userDetails);
        log.info("用户 {} 取消收藏，任务ID: {}", userId, taskId);
        favoriteAppService.removeFavorite(userId, taskId);
        return Result.success();
    }

    /**
     * 获取用户收藏列表
     *
     * @param userDetails 当前用户详情
     * @param page        页码
     * @param pageSize    每页大小
     * @return 收藏列表
     */
    @GetMapping("/list")
    public Result<List<FavoriteDTO>> list(
            @RequestAttribute("userDetails") UserDetails userDetails,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        Long userId = getUserIdFromUserDetails(userDetails);
        log.debug("用户 {} 获取收藏列表，页码: {}, 每页大小: {}", userId, page, pageSize);
        return Result.success(favoriteAppService.getUserFavorites(userId, page, pageSize));
    }

    /**
     * 获取用户收藏总数
     *
     * @param userDetails 当前用户详情
     * @return 收藏数量
     */
    @GetMapping("/count")
    public Result<Long> count(@RequestAttribute("userDetails") UserDetails userDetails) {
        Long userId = getUserIdFromUserDetails(userDetails);
        log.debug("用户 {} 获取收藏总数", userId);
        return Result.success(favoriteAppService.getUserFavoriteCount(userId));
    }

    /**
     * 检查是否已收藏
     *
     * @param taskId      任务ID
     * @param userDetails 当前用户详情
     * @return 是否已收藏
     */
    @GetMapping("/check/{taskId}")
    public Result<Boolean> checkFavorite(
            @PathVariable Long taskId,
            @RequestAttribute("userDetails") UserDetails userDetails) {
        Long userId = getUserIdFromUserDetails(userDetails);
        return Result.success(favoriteAppService.isFavorite(userId, taskId));
    }
}

package com.universe.life.interfaces.controller;

import com.universe.life.application.service.TradeAppService;
import com.universe.life.domain.entity.ComplaintEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.interfaces.vo.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trade")
@RequiredArgsConstructor
public class TradeController {

    private final TradeAppService tradeAppService;

    @GetMapping("/order/{id}")
    public Result<OrderEntity> getOrderById(@PathVariable Long id) {
        return Result.success(tradeAppService.getOrderById(id));
    }

    @GetMapping("/order/my")
    public Result<List<OrderEntity>> getMyOrders(@RequestAttribute Long userId) {
        return Result.success(tradeAppService.getMyOrders(userId));
    }

    @PostMapping("/order/{id}/approve")
    public Result<Void> approveOrder(
            @PathVariable Long id,
            @RequestParam boolean approved,
            @RequestAttribute Long userId) {
        tradeAppService.approveOrder(id, userId, approved);
        return Result.success();
    }

    @PostMapping("/order/{id}/submit")
    public Result<Void> submitOrder(@PathVariable Long id, @RequestAttribute Long userId) {
        tradeAppService.submitOrder(id, userId);
        return Result.success();
    }

    @PostMapping("/order/{id}/confirm")
    public Result<Void> confirmOrder(@PathVariable Long id, @RequestAttribute Long userId) {
        tradeAppService.confirmOrder(id, userId);
        return Result.success();
    }

    @PostMapping("/complaint")
    public Result<ComplaintEntity> createComplaint(
            @RequestParam Long orderId,
            @RequestParam String type,
            @RequestParam String reason,
            @RequestAttribute Long userId) {
        return Result.success(tradeAppService.createComplaint(orderId, userId, type, reason));
    }

    @GetMapping("/complaint/pending")
    public Result<List<ComplaintEntity>> getPendingComplaints() {
        return Result.success(tradeAppService.getPendingComplaints());
    }

    @PostMapping("/complaint/{id}/handle")
    public Result<Void> handleComplaint(
            @PathVariable Long id,
            @RequestParam String result,
            @RequestParam boolean supportComplainant,
            @RequestAttribute Long userId) {
        tradeAppService.handleComplaint(id, userId, result, supportComplainant);
        return Result.success();
    }
}

package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TradeAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.interfaces.rest.dto.OrderDeliverDTO;
import com.universe.life.interfaces.rest.dto.OrderProgressSubmitDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class TradeController {

    private final TradeAppService tradeAppService;

    public TradeController(TradeAppService tradeAppService) {
        this.tradeAppService = tradeAppService;
    }

    @PostMapping("/{orderId}/approve")
    public ApiResponseDTO<OrderEntity> approveOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.approveOrder(orderId));
    }

    @PostMapping("/{orderId}/reject")
    public ApiResponseDTO<OrderEntity> rejectOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.rejectOrder(orderId));
    }

    @PostMapping("/{orderId}/submit")
    public ApiResponseDTO<OrderEntity> submitOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.submitOrder(orderId));
    }

    @PostMapping("/{orderId}/progress")
    public ApiResponseDTO<Long> submitProgress(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderProgressSubmitDTO orderProgressSubmitDTO) {
        return ApiResponseDTO.success(tradeAppService.submitProgress(orderId, orderProgressSubmitDTO));
    }

    @PostMapping("/{orderId}/deliver")
    public ApiResponseDTO<OrderEntity> deliverOrder(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderDeliverDTO orderDeliverDTO) {
        return ApiResponseDTO.success(tradeAppService.deliverOrder(orderId, orderDeliverDTO));
    }

    @PostMapping("/{orderId}/confirm")
    public ApiResponseDTO<OrderEntity> confirmOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.confirmOrder(orderId));
    }

    @PostMapping("/{orderId}/back")
    public ApiResponseDTO<OrderEntity> backOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.backToInProgress(orderId));
    }

    @PostMapping("/{orderId}/dispute")
    public ApiResponseDTO<OrderEntity> disputeOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.enterDisputing(orderId));
    }

    @PostMapping("/{orderId}/resolve-dispute/receive")
    public ApiResponseDTO<OrderEntity> resolveDisputeToReceive(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.resolveDisputeToReceive(orderId));
    }

    @PostMapping("/{orderId}/resolve-dispute/cancel")
    public ApiResponseDTO<OrderEntity> resolveDisputeToCancel(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.resolveDisputeToCancel(orderId));
    }

    @PostMapping("/{orderId}/receive")
    public ApiResponseDTO<OrderEntity> receiveOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.receiveMoney(orderId));
    }

    @PostMapping("/{orderId}/abandon")
    public ApiResponseDTO<OrderEntity> abandonOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.abandonOrder(orderId));
    }

    @PostMapping("/{orderId}/cancel")
    public ApiResponseDTO<OrderEntity> cancelOrder(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.cancelOrder(orderId));
    }

    @GetMapping
    public ApiResponseDTO<List<OrderEntity>> queryOrderList(@RequestParam Long userId) {
        return ApiResponseDTO.success(tradeAppService.queryOrderList(userId));
    }

    @GetMapping("/{orderId}/progress")
    public ApiResponseDTO<List<OrderExecutionEntity>> queryOrderProgressList(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.queryOrderExecutionList(orderId));
    }

    @PostMapping("/timeout/process")
    public ApiResponseDTO<Integer> processTimeoutOrders() {
        return ApiResponseDTO.success(tradeAppService.processTimeoutOrders());
    }
}


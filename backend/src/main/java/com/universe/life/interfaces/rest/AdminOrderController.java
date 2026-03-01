package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TradeAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.OrderEntity;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final TradeAppService tradeAppService;

    public AdminOrderController(TradeAppService tradeAppService) {
        this.tradeAppService = tradeAppService;
    }

    @GetMapping
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<List<OrderEntity>> query(@RequestParam Long userId) {
        return ApiResponseDTO.success(tradeAppService.queryOrderList(userId));
    }

    @PostMapping("/{orderId}/approve")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<OrderEntity> approve(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.approveOrder(orderId));
    }

    @PostMapping("/{orderId}/reject")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<OrderEntity> reject(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.rejectOrder(orderId));
    }

    @PostMapping("/{orderId}/resolve-dispute/receive")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<OrderEntity> resolveDisputeToReceive(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.resolveDisputeToReceive(orderId));
    }

    @PostMapping("/{orderId}/resolve-dispute/cancel")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<OrderEntity> resolveDisputeToCancel(@PathVariable Long orderId) {
        return ApiResponseDTO.success(tradeAppService.resolveDisputeToCancel(orderId));
    }
}


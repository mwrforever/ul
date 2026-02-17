package com.universe.life.interfaces.rest;

import com.universe.life.application.service.TradeAppService;
import com.universe.life.common.exception.BizException;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.OrderExecutionEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.OrderDeliverDTO;
import com.universe.life.interfaces.rest.dto.OrderProgressSubmitDTO;
import com.universe.life.interfaces.rest.dto.app.AppOrderDeliverDTO;
import com.universe.life.interfaces.rest.dto.app.AppOrderProgressDTO;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/orders")
public class AppOrderController {

    private final TradeAppService tradeAppService;
    private final SecurityUserContext securityUserContext;

    public AppOrderController(TradeAppService tradeAppService, SecurityUserContext securityUserContext) {
        this.tradeAppService = tradeAppService;
        this.securityUserContext = securityUserContext;
    }

    @GetMapping
    public ApiResponseDTO<List<OrderEntity>> queryOrderList() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(tradeAppService.queryOrderList(currentUserId));
    }

    @GetMapping("/{orderId}/progress")
    public ApiResponseDTO<List<OrderExecutionEntity>> queryOrderProgressList(@PathVariable Long orderId) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        return ApiResponseDTO.success(tradeAppService.queryOrderExecutionList(orderId));
    }

    @PostMapping("/{orderId}/progress")
    public ApiResponseDTO<Long> submitProgress(@PathVariable Long orderId, @Valid @RequestBody AppOrderProgressDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        OrderProgressSubmitDTO dto = new OrderProgressSubmitDTO();
        dto.setWorkerUserId(currentUserId);
        dto.setContent(request.getContent());
        return ApiResponseDTO.success(tradeAppService.submitProgress(orderId, dto));
    }

    @PostMapping("/{orderId}/deliver")
    public ApiResponseDTO<OrderEntity> deliverOrder(@PathVariable Long orderId, @Valid @RequestBody AppOrderDeliverDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        OrderDeliverDTO dto = new OrderDeliverDTO();
        dto.setWorkerUserId(currentUserId);
        dto.setContent(request.getContent());
        dto.setAttachmentUrl(request.getAttachmentUrl());
        return ApiResponseDTO.success(tradeAppService.deliverOrder(orderId, dto));
    }

    @PostMapping("/{orderId}/confirm")
    public ApiResponseDTO<OrderEntity> confirmOrder(@PathVariable Long orderId) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        return ApiResponseDTO.success(tradeAppService.confirmOrder(orderId));
    }

    @PostMapping("/{orderId}/back")
    public ApiResponseDTO<OrderEntity> backOrder(@PathVariable Long orderId) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        return ApiResponseDTO.success(tradeAppService.backToInProgress(orderId));
    }

    @PostMapping("/{orderId}/dispute")
    public ApiResponseDTO<OrderEntity> disputeOrder(@PathVariable Long orderId) {
        Long currentUserId = securityUserContext.requireUserId();
        assertOrderOwnership(orderId, currentUserId);
        return ApiResponseDTO.success(tradeAppService.enterDisputing(orderId));
    }

    private void assertOrderOwnership(Long orderId, Long userId) {
        OrderEntity order = tradeAppService.queryOrderDetail(orderId);
        if (!userId.equals(order.getPublisherUserId()) && !userId.equals(order.getWorkerUserId())) {
            throw new BizException(403, "order permission denied");
        }
    }
}

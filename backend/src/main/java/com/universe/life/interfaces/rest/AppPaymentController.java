package com.universe.life.interfaces.rest;

import com.universe.life.application.service.PaymentAppService;
import com.universe.life.application.service.TradeAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.common.exception.BizException;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.infrastructure.security.SecurityUserContext;
import com.universe.life.interfaces.rest.dto.PaymentCheckoutResultDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.app.AppPayDTO;
import com.universe.life.interfaces.rest.dto.app.AppWalletRechargeDTO;
import com.universe.life.interfaces.rest.dto.app.AppWalletWithdrawDTO;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app/payments")
public class AppPaymentController {

    private final PaymentAppService paymentAppService;
    private final TradeAppService tradeAppService;
    private final SecurityUserContext securityUserContext;

    public AppPaymentController(
            PaymentAppService paymentAppService,
            TradeAppService tradeAppService,
            SecurityUserContext securityUserContext) {
        this.paymentAppService = paymentAppService;
        this.tradeAppService = tradeAppService;
        this.securityUserContext = securityUserContext;
    }

    @PostMapping
    public ApiResponseDTO<Long> createPayment(@Valid @RequestBody AppPayDTO request) {
        return ApiResponseDTO.success(createPayDTOAndValidate(request).paymentId());
    }

    @PostMapping("/checkout")
    public ApiResponseDTO<PaymentCheckoutResultDTO> createPaymentCheckout(@Valid @RequestBody AppPayDTO request) {
        return ApiResponseDTO.success(createPayDTOAndValidate(request));
    }

    private PaymentCheckoutResultDTO createPayDTOAndValidate(AppPayDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        var order = tradeAppService.queryOrderDetail(request.getOrderId());
        if (!currentUserId.equals(order.getPublisherUserId()) && !currentUserId.equals(order.getWorkerUserId())) {
            throw new BizException(403, com.universe.life.common.exception.ErrorMessageConstants.PAYMENT_PERMISSION_DENIED);
        }
        PayDTO dto = new PayDTO();
        dto.setUserId(currentUserId);
        dto.setOrderId(request.getOrderId());
        dto.setPaymentType(request.getPaymentType());
        dto.setAmount(request.getAmount());
        dto.setAmountFen(request.getAmountFen());
        dto.setPayPassword(request.getPayPassword());
        return paymentAppService.createPaymentCheckout(dto);
    }

    @GetMapping
    public ApiResponseDTO<List<PaymentRecordEntity>> queryPaymentList() {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(paymentAppService.queryPaymentList(currentUserId));
    }

    @PostMapping("/wallet/recharge")
    public ApiResponseDTO<PaymentCheckoutResultDTO> walletRecharge(@Valid @RequestBody AppWalletRechargeDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(paymentAppService.createWalletRecharge(
                currentUserId, request.getPaymentType(), request.getAmount(), request.getAmountFen()));
    }

    @PostMapping("/wallet/withdraw")
    public ApiResponseDTO<Long> walletWithdraw(@Valid @RequestBody AppWalletWithdrawDTO request) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(paymentAppService.createWalletWithdraw(
                currentUserId, request.getAmount(), request.getAmountFen(), request.getAccountNo()));
    }

    @GetMapping("/flows")
    public ApiResponseDTO<List<PaymentRecordEntity>> queryFlowList(
            @RequestParam(required = false) String bizType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Long currentUserId = securityUserContext.requireUserId();
        return ApiResponseDTO.success(paymentAppService.queryFundFlowList(currentUserId, bizType, status, startDate, endDate));
    }
}



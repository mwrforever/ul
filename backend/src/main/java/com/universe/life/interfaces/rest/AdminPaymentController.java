package com.universe.life.interfaces.rest;

import com.universe.life.application.service.PaymentAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.interfaces.rest.dto.PayDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.PaymentCheckoutResultDTO;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/payments")
public class AdminPaymentController {

    private final PaymentAppService paymentAppService;

    public AdminPaymentController(PaymentAppService paymentAppService) {
        this.paymentAppService = paymentAppService;
    }

    @PostMapping
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<Long> createPayment(@Valid @RequestBody PayDTO payDTO) {
        return ApiResponseDTO.success(paymentAppService.createPayment(payDTO));
    }

    @PostMapping("/checkout")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<PaymentCheckoutResultDTO> createPaymentCheckout(@Valid @RequestBody PayDTO payDTO) {
        return ApiResponseDTO.success(paymentAppService.createPaymentCheckout(payDTO));
    }

    @PostMapping("/callback")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<PaymentRecordEntity> paymentCallback(@Valid @RequestBody PaymentCallbackDTO paymentCallbackDTO) {
        return ApiResponseDTO.success(paymentAppService.handlePaymentCallback(paymentCallbackDTO));
    }

    @GetMapping
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<List<PaymentRecordEntity>> queryPaymentList(
            @RequestParam Long userId,
            @RequestParam(required = false) Long orderId) {
        return ApiResponseDTO.success(paymentAppService.queryPaymentList(userId, orderId));
    }

    @GetMapping("/flows")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ApiResponseDTO<List<PaymentRecordEntity>> queryFlowList(
            @RequestParam Long userId,
            @RequestParam(required = false) Long orderId,
            @RequestParam(required = false) String bizType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ApiResponseDTO.success(paymentAppService.queryFundFlowList(
                userId,
                orderId,
                bizType,
                status,
                startDate,
                endDate));
    }

    @GetMapping(value = "/flows/export", produces = "text/csv")
    @PreAuthorize("@pms.hasPermission('ORDER_MANAGE')")
    public ResponseEntity<byte[]> exportFlowList(
            @RequestParam Long userId,
            @RequestParam(required = false) Long orderId,
            @RequestParam(required = false) String bizType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        String csv = paymentAppService.exportFundFlowCsv(userId, orderId, bizType, status, startDate, endDate);
        byte[] body = csv.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=fund_flow.csv")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(body);
    }
}


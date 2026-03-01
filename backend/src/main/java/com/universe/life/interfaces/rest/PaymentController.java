package com.universe.life.interfaces.rest;

import com.universe.life.application.service.PaymentAppService;
import com.universe.life.common.dto.ApiResponseDTO;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.interfaces.rest.dto.PaymentCheckoutResultDTO;
import com.universe.life.interfaces.rest.dto.PaymentCallbackDTO;
import com.universe.life.interfaces.rest.dto.PayDTO;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentAppService paymentAppService;

    public PaymentController(PaymentAppService paymentAppService) {
        this.paymentAppService = paymentAppService;
    }

    @PostMapping
    public ApiResponseDTO<Long> createPayment(@Valid @RequestBody PayDTO payDTO) {
        return ApiResponseDTO.success(paymentAppService.createPayment(payDTO));
    }

    @PostMapping("/checkout")
    public ApiResponseDTO<PaymentCheckoutResultDTO> createPaymentCheckout(@Valid @RequestBody PayDTO payDTO) {
        return ApiResponseDTO.success(paymentAppService.createPaymentCheckout(payDTO));
    }

    @PostMapping("/callback")
    public ApiResponseDTO<PaymentRecordEntity> paymentCallback(@Valid @RequestBody PaymentCallbackDTO paymentCallbackDTO) {
        return ApiResponseDTO.success(paymentAppService.handlePaymentCallback(paymentCallbackDTO));
    }

    @GetMapping
    public ApiResponseDTO<List<PaymentRecordEntity>> queryPaymentList(@RequestParam Long userId) {
        return ApiResponseDTO.success(paymentAppService.queryPaymentList(userId));
    }

    @GetMapping("/flows")
    public ApiResponseDTO<List<PaymentRecordEntity>> queryFlowList(
            @RequestParam Long userId,
            @RequestParam(required = false) String bizType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ApiResponseDTO.success(paymentAppService.queryFundFlowList(userId, bizType, status, startDate, endDate));
    }

    @GetMapping(value = "/flows/export", produces = "text/csv")
    public ResponseEntity<byte[]> exportFlowList(
            @RequestParam Long userId,
            @RequestParam(required = false) String bizType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        String csv = paymentAppService.exportFundFlowCsv(userId, bizType, status, startDate, endDate);
        byte[] body = csv.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=fund_flow.csv")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(body);
    }
}


package com.universe.life.common.exception;

import com.universe.life.common.dto.ApiResponseDTO;
import jakarta.validation.ConstraintViolationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BizException.class)
    public ApiResponseDTO<Void> handleBiz(BizException exception) {
        String message = exception.getMessage();
        if (message == null || message.isBlank()) {
            message = ErrorMessageConstants.SERVICE_ERROR;
        }
        return ApiResponseDTO.fail(exception.getCode(), message);
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, ConstraintViolationException.class})
    public ApiResponseDTO<Void> handleValid(Exception exception) {
        return ApiResponseDTO.fail(400, ErrorMessageConstants.VALIDATION_FAILED);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ApiResponseDTO<Void> handleMaxUploadSize(MaxUploadSizeExceededException exception) {
        return ApiResponseDTO.fail(400, "\u4e0a\u4f20\u6587\u4ef6\u8fc7\u5927\uff0c\u8bf7\u4e0d\u8981\u8d85\u8fc7 100MB");
    }

    @ExceptionHandler(Exception.class)
    public ApiResponseDTO<Void> handleAll(Exception exception) {
        return ApiResponseDTO.fail(500, ErrorMessageConstants.SERVICE_ERROR);
    }
}


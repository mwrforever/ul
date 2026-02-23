package com.universe.life.common.exception;

import com.universe.life.common.dto.ApiResponseDTO;
import jakarta.validation.ConstraintViolationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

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

    @ExceptionHandler(Exception.class)
    public ApiResponseDTO<Void> handleAll(Exception exception) {
        return ApiResponseDTO.fail(500, ErrorMessageConstants.SERVICE_ERROR);
    }
}

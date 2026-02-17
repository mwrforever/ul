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
        return ApiResponseDTO.fail(exception.getCode(), exception.getMessage());
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, ConstraintViolationException.class})
    public ApiResponseDTO<Void> handleValid(Exception exception) {
        return ApiResponseDTO.fail(400, exception.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ApiResponseDTO<Void> handleAll(Exception exception) {
        return ApiResponseDTO.fail(500, exception.getMessage());
    }
}

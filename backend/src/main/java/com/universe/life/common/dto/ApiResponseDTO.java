package com.universe.life.common.dto;

public record ApiResponseDTO<T>(int code, String message, T data) {

    public static <T> ApiResponseDTO<T> success(T data) {
        return new ApiResponseDTO<>(200, "success", data);
    }

    public static ApiResponseDTO<Void> fail(int code, String message) {
        return new ApiResponseDTO<>(code, message, null);
    }
}


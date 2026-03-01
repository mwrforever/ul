package com.universe.life.common.dto;

import java.util.List;

public record PageResultDTO<T>(
        long pageNo,
        long pageSize,
        long total,
        List<T> records) {
}



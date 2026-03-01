package com.universe.life.infrastructure.config;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Configuration;

@Configuration
@MapperScan("com.universe.life.infrastructure.persistence.mapper")
public class MysqlMapperScanConfig {
}


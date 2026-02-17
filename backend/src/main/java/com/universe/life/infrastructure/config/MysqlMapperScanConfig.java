package com.universe.life.infrastructure.config;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(prefix = "universe.repository", name = "mode", havingValue = "mysql")
@MapperScan("com.universe.life.infrastructure.persistence.mapper")
public class MysqlMapperScanConfig {
}

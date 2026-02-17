package com.universe.life;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.universe.life.infrastructure.mapper")
public class UniverseLifeApplication {

    public static void main(String[] args) {
        SpringApplication.run(UniverseLifeApplication.class, args);
    }
}

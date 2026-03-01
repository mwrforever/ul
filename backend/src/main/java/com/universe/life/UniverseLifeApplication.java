package com.universe.life;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class UniverseLifeApplication {

    public static void main(String[] args) {
        SpringApplication.run(UniverseLifeApplication.class, args);
    }
}


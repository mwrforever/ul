package com.universe.life.infrastructure.config.properties;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;


@Component
@Getter
@Setter
@ConfigurationProperties(prefix = "universe.file")
public class FileStorageProperties {
    private String avatarDir = "uploads/avatar";
    private String chatDir = "uploads/chat";
}


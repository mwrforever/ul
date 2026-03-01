package com.universe.life.infrastructure.config.properties;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;


@Component
@Getter
@Setter
@ConfigurationProperties(prefix = "universe.cos")
public class CosStorageProperties {
    private String secretId;
    private String secretKey;
    
    private String bucket;
    private String tempBucket;
    private String region;
    private String stsRoleArn;
    private String stsExternalId;
    private int stsDurationSeconds = 1800;
    private int chatSignExpireMinutes = 30;

    public String getEffectiveTempBucket() {
        return tempBucket == null || tempBucket.isBlank() ? bucket : tempBucket;
    }
}


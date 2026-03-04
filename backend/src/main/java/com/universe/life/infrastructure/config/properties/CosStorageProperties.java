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
    // COS 主密钥，仅后端使用。
    private String secretId;
    private String secretKey;

    // 正式桶名称。
    private String formalBucket;
    // 临时桶名称，前端仅允许上传到该桶。
    private String tempBucket;
    // 默认地域保持广州，满足需求中的默认约束。
    private String region;
    // 按需求保留变量命名（ASSENBLE）。
    private String tempCosAssenbleRole;
    private String stsExternalId;
    private int stsDurationSeconds = 1800;
    private int chatSignExpireMinutes = 30;

    public String getEffectiveTempBucket() {
        return tempBucket;
    }

    public String getEffectiveFormalBucket() {
        return formalBucket;
    }
}


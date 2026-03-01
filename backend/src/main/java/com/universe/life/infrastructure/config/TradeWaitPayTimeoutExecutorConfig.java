package com.universe.life.infrastructure.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration
@ConditionalOnProperty(prefix = "universe.trade.wait-pay-timeout", name = "enabled", havingValue = "true", matchIfMissing = true)
public class TradeWaitPayTimeoutExecutorConfig {

    @Bean("waitPayTransportExecutor")
    public ThreadPoolTaskExecutor waitPayTransportExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setThreadNamePrefix("wait-pay-move-");
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(2);
        executor.setQueueCapacity(32);
        executor.initialize();
        return executor;
    }

    @Bean("waitPayConsumeExecutor")
    public ThreadPoolTaskExecutor waitPayConsumeExecutor(TradeWaitPayTimeoutProperties properties) {
        int consumerCore = Math.max(1, properties.getConsumeCoreSize());
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setThreadNamePrefix("wait-pay-consume-");
        executor.setCorePoolSize(consumerCore);
        executor.setMaxPoolSize(consumerCore);
        executor.setQueueCapacity(128);
        executor.initialize();
        return executor;
    }
}


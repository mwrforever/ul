package com.universe.life.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "universe.trade.wait-pay-timeout")
public class TradeWaitPayTimeoutProperties {

    private boolean enabled = true;
    private long minutes = 30;
    private long transportPollMs = 1000;
    private int consumeCoreSize = 4;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public long getMinutes() {
        return minutes;
    }

    public void setMinutes(long minutes) {
        this.minutes = minutes;
    }

    public long getTransportPollMs() {
        return transportPollMs;
    }

    public void setTransportPollMs(long transportPollMs) {
        this.transportPollMs = transportPollMs;
    }

    public int getConsumeCoreSize() {
        return consumeCoreSize;
    }

    public void setConsumeCoreSize(int consumeCoreSize) {
        this.consumeCoreSize = consumeCoreSize;
    }
}


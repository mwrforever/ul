package com.universe.life.application.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(prefix = "universe.trade.wait-pay-timeout", name = "enabled", havingValue = "false", matchIfMissing = true)
public class NoopWaitPayTimeoutService implements WaitPayTimeoutService {

    @Override
    public void schedule(Long taskId) {
        // no-op
    }

    @Override
    public void cancel(Long taskId) {
        // no-op
    }
}


package com.universe.life.infrastructure.scheduler;

import com.universe.life.application.service.TradeAppService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class TradeTimeoutScheduler {

    private static final Logger LOGGER = LoggerFactory.getLogger(TradeTimeoutScheduler.class);
    private final TradeAppService tradeAppService;

    public TradeTimeoutScheduler(TradeAppService tradeAppService) {
        this.tradeAppService = tradeAppService;
    }

    @Scheduled(fixedDelayString = "${universe.trade.timeout-fixed-delay-ms:300000}")
    public void processTimeoutOrders() {
        int changed = tradeAppService.processTimeoutOrders();
        if (changed > 0) {
            LOGGER.info("trade timeout process finished, changed={}", changed);
        }
    }
}


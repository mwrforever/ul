package com.universe.life.infrastructure.scheduler;

import com.universe.life.application.service.WaitPayTimeoutService;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.enums.TaskStatus;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.infrastructure.config.TradeWaitPayTimeoutProperties;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.redisson.api.RBlockingQueue;
import org.redisson.api.RScoredSortedSet;
import org.redisson.api.RedissonClient;
import org.redisson.client.protocol.ScoredEntry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(prefix = "universe.trade.wait-pay-timeout", name = "enabled", havingValue = "true")
public class RedissonWaitPayTimeoutService implements WaitPayTimeoutService {

    private static final Logger LOGGER = LoggerFactory.getLogger(RedissonWaitPayTimeoutService.class);
    private static final String WAIT_PAY_DELAY_BUCKET_KEY = "ul:task:wait_pay:delay_bucket";
    private static final String WAIT_PAY_READY_QUEUE_KEY = "ul:task:wait_pay:ready_queue";

    private final RedissonClient redissonClient;
    private final TaskRepository taskRepository;
    private final OrderRepository orderRepository;
    private final ThreadPoolTaskExecutor waitPayTransportExecutor;
    private final ThreadPoolTaskExecutor waitPayConsumeExecutor;
    private final TradeWaitPayTimeoutProperties properties;
    private final AtomicBoolean running = new AtomicBoolean(false);

    public RedissonWaitPayTimeoutService(
            RedissonClient redissonClient,
            TaskRepository taskRepository,
            OrderRepository orderRepository,
            @Qualifier("waitPayTransportExecutor") ThreadPoolTaskExecutor waitPayTransportExecutor,
            @Qualifier("waitPayConsumeExecutor") ThreadPoolTaskExecutor waitPayConsumeExecutor,
            TradeWaitPayTimeoutProperties properties) {
        this.redissonClient = redissonClient;
        this.taskRepository = taskRepository;
        this.orderRepository = orderRepository;
        this.waitPayTransportExecutor = waitPayTransportExecutor;
        this.waitPayConsumeExecutor = waitPayConsumeExecutor;
        this.properties = properties;
    }

    @PostConstruct
    public void startWorkers() {
        if (!running.compareAndSet(false, true)) {
            return;
        }
        for (int i = 0; i < 2; i++) {
            waitPayTransportExecutor.execute(this::runTransportLoop);
        }
        int consumerThreads = Math.max(1, waitPayConsumeExecutor.getCorePoolSize());
        for (int i = 0; i < consumerThreads; i++) {
            waitPayConsumeExecutor.execute(this::runConsumeLoop);
        }
    }

    @PreDestroy
    public void stopWorkers() {
        running.set(false);
    }

    @Override
    public void schedule(Long taskId) {
        if (taskId == null) {
            return;
        }
        long timeoutAtMillis = System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(Math.max(1, properties.getMinutes()));
        delayBucket().add(timeoutAtMillis, taskId);
    }

    @Override
    public void cancel(Long taskId) {
        if (taskId == null) {
            return;
        }
        delayBucket().remove(taskId);
    }

    private void runTransportLoop() {
        while (running.get()) {
            try {
                int moved = transportDueTasks();
                if (moved > 0) {
                    LOGGER.info("wait-pay timeout transport moved {} task(s)", moved);
                }
                TimeUnit.MILLISECONDS.sleep(Math.max(200, properties.getTransportPollMs()));
            } catch (InterruptedException interruptedException) {
                Thread.currentThread().interrupt();
                return;
            } catch (Exception exception) {
                LOGGER.error("wait-pay timeout transport error", exception);
            }
        }
    }

    private void runConsumeLoop() {
        while (running.get()) {
            try {
                Long taskId = readyQueue().poll(1, TimeUnit.SECONDS);
                if (taskId == null) {
                    continue;
                }
                consumeTaskTimeout(taskId);
            } catch (InterruptedException interruptedException) {
                Thread.currentThread().interrupt();
                return;
            } catch (Exception exception) {
                LOGGER.error("wait-pay timeout consume error", exception);
            }
        }
    }

    private int transportDueTasks() {
        long now = System.currentTimeMillis();
        Collection<ScoredEntry<Long>> dueEntries = delayBucket().entryRange(0, true, now, true, 0, 128);
        int moved = 0;
        for (ScoredEntry<Long> entry : dueEntries) {
            Long taskId = entry.getValue();
            if (taskId == null) {
                continue;
            }
            if (delayBucket().remove(taskId)) {
                readyQueue().offer(taskId);
                moved++;
            }
        }
        return moved;
    }

    private void consumeTaskTimeout(Long taskId) {
        Optional<TaskEntity> optionalTask = taskRepository.findById(taskId);
        if (optionalTask.isEmpty()) {
            return;
        }
        TaskEntity taskEntity = optionalTask.get();
        if (taskEntity.getStatus() != TaskStatus.WAIT_PAY) {
            return;
        }
        for (OrderEntity orderEntity : orderRepository.queryByTaskIdAndStatus(taskId, OrderStatus.WAIT_PAY)) {
            orderEntity.setStatus(OrderStatus.CANCELED);
            orderEntity.setUpdateTime(LocalDateTime.now());
            orderRepository.saveOrder(orderEntity);
        }
        taskEntity.setStatus(TaskStatus.RECRUITING);
        Integer currentApplyCount = taskEntity.getCurrentApplyCount() == null ? 0 : taskEntity.getCurrentApplyCount();
        taskEntity.setCurrentApplyCount(Math.max(0, currentApplyCount - 1));
        taskEntity.setUpdateTime(LocalDateTime.now());
        taskRepository.saveTask(taskEntity);
        LOGGER.info("task {} reverted to recruiting because wait-pay timeout exceeded {} minute(s)", taskId, properties.getMinutes());
    }

    private RScoredSortedSet<Long> delayBucket() {
        return redissonClient.getScoredSortedSet(WAIT_PAY_DELAY_BUCKET_KEY);
    }

    private RBlockingQueue<Long> readyQueue() {
        return redissonClient.getBlockingQueue(WAIT_PAY_READY_QUEUE_KEY);
    }
}


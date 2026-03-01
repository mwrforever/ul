package com.universe.life.application.service;

import com.universe.life.domain.enums.OrderStatus;
import com.universe.life.domain.entity.NotificationEntity;
import com.universe.life.domain.entity.OrderEntity;
import com.universe.life.domain.entity.PaymentRecordEntity;
import com.universe.life.domain.entity.TaskEntity;
import com.universe.life.domain.repository.AppealRepository;
import com.universe.life.domain.repository.NotificationRepository;
import com.universe.life.domain.repository.OrderRepository;
import com.universe.life.domain.repository.PaymentRepository;
import com.universe.life.domain.repository.TaskRepository;
import com.universe.life.interfaces.rest.dto.UserStatsDTO;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class StatsAppService {

    private final TaskRepository taskRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final AppealRepository appealRepository;
    private final NotificationRepository notificationRepository;

    public StatsAppService(
            TaskRepository taskRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            AppealRepository appealRepository,
            NotificationRepository notificationRepository) {
        this.taskRepository = taskRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.appealRepository = appealRepository;
        this.notificationRepository = notificationRepository;
    }

    public UserStatsDTO queryUserStats(Long userId) {
        int publishedTaskCount = countPublishedTasks(userId);
        List<OrderEntity> orders = orderRepository.queryByUserId(userId);
        int participatedOrderCount = orders.size();
        int completedOrderCount = 0;
        for (OrderEntity order : orders) {
            if (OrderStatus.COMPLETED == order.getStatus()) {
                completedOrderCount++;
            }
        }

        int appealCount = appealRepository.queryByApplicantUserId(userId).size();
        List<NotificationEntity> notificationList = notificationRepository.queryByUserId(userId);
        int notificationCount = notificationList.size();
        int unreadNotificationCount = 0;
        for (com.universe.life.domain.entity.NotificationEntity item : notificationList) {
            if (item.getReadFlag() == null || item.getReadFlag() == 0) {
                unreadNotificationCount++;
            }
        }

        BigDecimal successPaymentAmount = sumSuccessPaymentAmount(userId);
        return new UserStatsDTO(
                userId,
                publishedTaskCount,
                participatedOrderCount,
                completedOrderCount,
                appealCount,
                notificationCount,
                unreadNotificationCount,
                successPaymentAmount);
    }

    private int countPublishedTasks(Long userId) {
        int count = 0;
        for (TaskEntity task : taskRepository.queryTasks()) {
            if (userId.equals(task.getPublisherUserId())) {
                count++;
            }
        }
        return count;
    }

    private BigDecimal sumSuccessPaymentAmount(Long userId) {
        BigDecimal total = BigDecimal.ZERO;
        for (PaymentRecordEntity payment : paymentRepository.queryByUserId(userId)) {
            if (!"SUCCESS".equalsIgnoreCase(payment.getStatus()) || payment.getAmount() == null) {
                continue;
            }
            total = total.add(payment.getAmount());
        }
        return total;
    }
}


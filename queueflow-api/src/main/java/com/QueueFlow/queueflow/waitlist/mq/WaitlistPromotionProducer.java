package com.QueueFlow.queueflow.waitlist.mq;

import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class WaitlistPromotionProducer {

    private final RabbitTemplate rabbitTemplate;

    public void sendAfterCommit(Long scheduleId, Long cancelledBookingId) {
        WaitlistPromotionMessage message = new WaitlistPromotionMessage(
                scheduleId,
                cancelledBookingId,
                LocalDateTime.now()
        );

        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send(message);
                }
            });
            return;
        }

        send(message);
    }

    private void send(WaitlistPromotionMessage message) {
        rabbitTemplate.convertAndSend(
                WaitlistPromotionMqConfig.EXCHANGE,
                WaitlistPromotionMqConfig.ROUTING_KEY,
                message
        );
    }
}

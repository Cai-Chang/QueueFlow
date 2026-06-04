package com.QueueFlow.queueflow.waitlist.mq;

import com.QueueFlow.queueflow.waitlist.service.WaitlistPromotionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WaitlistPromotionConsumer {

    private final WaitlistPromotionService waitlistPromotionService;

    @RabbitListener(queues = WaitlistPromotionMqConfig.QUEUE)
    public void handle(WaitlistPromotionMessage message) {
        boolean promoted = waitlistPromotionService.promoteFirstWaiting(message.getScheduleId());
        log.info(
                "Waitlist promotion message handled. scheduleId={}, cancelledBookingId={}, promoted={}",
                message.getScheduleId(),
                message.getCancelledBookingId(),
                promoted
        );
    }
}

package com.QueueFlow.queueflow.waitlist.mq;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WaitlistPromotionMessage {

    private Long scheduleId;

    private Long cancelledBookingId;

    private LocalDateTime eventTime;
}

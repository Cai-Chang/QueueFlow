package com.QueueFlow.queueflow.booking.vo;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BookingOrderVO {

    private Long id;

    private String bookingNo;

    private Long userId;

    private Long resourceId;

    private Long scheduleId;

    private String status;

    private String cancelReason;

    private LocalDateTime bookedAt;

    private LocalDateTime cancelledAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

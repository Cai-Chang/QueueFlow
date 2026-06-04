package com.QueueFlow.queueflow.booking.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("booking_order")
public class BookingOrder {

    @TableId(type = IdType.ASSIGN_ID)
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

package com.QueueFlow.queueflow.waitlist.service.impl;

import com.QueueFlow.queueflow.booking.entity.BookingOrder;
import com.QueueFlow.queueflow.booking.mapper.BookingOrderMapper;
import com.QueueFlow.queueflow.notification.service.NotificationService;
import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.QueueFlow.queueflow.schedule.mapper.ResourceScheduleMapper;
import com.QueueFlow.queueflow.waitlist.entity.WaitlistRecord;
import com.QueueFlow.queueflow.waitlist.mapper.WaitlistRecordMapper;
import com.QueueFlow.queueflow.waitlist.service.WaitlistPromotionService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WaitlistPromotionServiceImpl implements WaitlistPromotionService {

    private static final int SCHEDULE_STATUS_OPEN = 1;
    private static final String BOOKING_STATUS_BOOKED = "BOOKED";
    private static final String WAITLIST_STATUS_WAITING = "WAITING";
    private static final String WAITLIST_STATUS_PROMOTED = "PROMOTED";
    private static final String NOTIFY_WAITLIST_PROMOTED = "WAITLIST_PROMOTED";

    private final WaitlistRecordMapper waitlistRecordMapper;
    private final ResourceScheduleMapper resourceScheduleMapper;
    private final BookingOrderMapper bookingOrderMapper;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public boolean promoteFirstWaiting(Long scheduleId) {
        ResourceSchedule schedule = resourceScheduleMapper.selectById(scheduleId);
        if (schedule == null || !Integer.valueOf(SCHEDULE_STATUS_OPEN).equals(schedule.getStatus())) {
            return false;
        }

        WaitlistRecord waitlistRecord = waitlistRecordMapper.selectOne(
                new LambdaQueryWrapper<WaitlistRecord>()
                        .eq(WaitlistRecord::getScheduleId, scheduleId)
                        .eq(WaitlistRecord::getStatus, WAITLIST_STATUS_WAITING)
                        .orderByAsc(WaitlistRecord::getQueueNo)
                        .last("LIMIT 1")
        );
        if (waitlistRecord == null) {
            return false;
        }

        int decreased = resourceScheduleMapper.decreaseAvailableCount(schedule.getId(), schedule.getVersion());
        if (decreased == 0) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now();
        BookingOrder bookingOrder = new BookingOrder();
        bookingOrder.setBookingNo(generateBookingNo());
        bookingOrder.setUserId(waitlistRecord.getUserId());
        bookingOrder.setResourceId(waitlistRecord.getResourceId());
        bookingOrder.setScheduleId(waitlistRecord.getScheduleId());
        bookingOrder.setStatus(BOOKING_STATUS_BOOKED);
        bookingOrder.setBookedAt(now);
        bookingOrder.setCreatedAt(now);
        bookingOrder.setUpdatedAt(now);
        bookingOrderMapper.insert(bookingOrder);

        waitlistRecord.setStatus(WAITLIST_STATUS_PROMOTED);
        waitlistRecord.setUpdatedAt(now);
        waitlistRecordMapper.updateById(waitlistRecord);

        notificationService.createSentNotification(
                waitlistRecord.getUserId(),
                NOTIFY_WAITLIST_PROMOTED,
                "Waitlist promoted",
                "Your waitlist record has been promoted to booking " + bookingOrder.getBookingNo() + "."
        );

        return true;
    }

    private String generateBookingNo() {
        return "BK" + UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase();
    }
}

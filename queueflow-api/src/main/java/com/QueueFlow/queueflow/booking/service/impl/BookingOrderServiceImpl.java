package com.QueueFlow.queueflow.booking.service.impl;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.booking.dto.BookingCancelRequest;
import com.QueueFlow.queueflow.booking.dto.BookingCreateRequest;
import com.QueueFlow.queueflow.booking.entity.BookingOrder;
import com.QueueFlow.queueflow.booking.mapper.BookingOrderMapper;
import com.QueueFlow.queueflow.booking.service.BookingOrderService;
import com.QueueFlow.queueflow.booking.vo.BookingOrderVO;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.notification.service.NotificationService;
import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.QueueFlow.queueflow.schedule.mapper.ResourceScheduleMapper;
import com.QueueFlow.queueflow.waitlist.mq.WaitlistPromotionProducer;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingOrderServiceImpl implements BookingOrderService {

    private static final int SCHEDULE_STATUS_OPEN = 1;
    private static final String STATUS_BOOKED = "BOOKED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String NOTIFY_BOOKING_CREATED = "BOOKING_CREATED";
    private static final String NOTIFY_BOOKING_CANCELLED = "BOOKING_CANCELLED";

    private final BookingOrderMapper bookingOrderMapper;
    private final ResourceScheduleMapper resourceScheduleMapper;
    private final NotificationService notificationService;
    private final WaitlistPromotionProducer waitlistPromotionProducer;

    @Override
    @Transactional
    public BookingOrderVO create(BookingCreateRequest request, LoginUser loginUser) {
        ResourceSchedule schedule = getOpenSchedule(request.getScheduleId());
        ensureNotBooked(loginUser.getUserId(), schedule.getId());

        int updated = resourceScheduleMapper.decreaseAvailableCount(schedule.getId(), schedule.getVersion());
        if (updated == 0) {
            throw new BusinessException(ErrorCode.CAPACITY_FULL);
        }

        LocalDateTime now = LocalDateTime.now();
        BookingOrder bookingOrder = new BookingOrder();
        bookingOrder.setBookingNo(generateBookingNo());
        bookingOrder.setUserId(loginUser.getUserId());
        bookingOrder.setResourceId(schedule.getResourceId());
        bookingOrder.setScheduleId(schedule.getId());
        bookingOrder.setStatus(STATUS_BOOKED);
        bookingOrder.setBookedAt(now);
        bookingOrder.setCreatedAt(now);
        bookingOrder.setUpdatedAt(now);
        bookingOrderMapper.insert(bookingOrder);
        notificationService.createSentNotification(
                loginUser.getUserId(),
                NOTIFY_BOOKING_CREATED,
                "Booking created",
                "Your booking " + bookingOrder.getBookingNo() + " has been created successfully."
        );

        return toVO(bookingOrder);
    }

    @Override
    @Transactional
    public void cancel(Long bookingId, BookingCancelRequest request, LoginUser loginUser) {
        BookingOrder bookingOrder = getOwnedBooking(bookingId, loginUser.getUserId());
        if (!STATUS_BOOKED.equals(bookingOrder.getStatus())) {
            throw new BusinessException(ErrorCode.INVALID_STATUS);
        }

        LocalDateTime now = LocalDateTime.now();
        bookingOrder.setStatus(STATUS_CANCELLED);
        bookingOrder.setCancelReason(request.getCancelReason());
        bookingOrder.setCancelledAt(now);
        bookingOrder.setUpdatedAt(now);
        bookingOrderMapper.updateById(bookingOrder);
        resourceScheduleMapper.increaseAvailableCount(bookingOrder.getScheduleId());
        waitlistPromotionProducer.sendAfterCommit(bookingOrder.getScheduleId(), bookingOrder.getId());
        notificationService.createSentNotification(
                loginUser.getUserId(),
                NOTIFY_BOOKING_CANCELLED,
                "Booking cancelled",
                "Your booking " + bookingOrder.getBookingNo() + " has been cancelled."
        );
    }

    @Override
    public BookingOrderVO getDetail(Long bookingId, LoginUser loginUser) {
        return toVO(getOwnedBooking(bookingId, loginUser.getUserId()));
    }

    @Override
    public List<BookingOrderVO> listMine(String status, LoginUser loginUser) {
        LambdaQueryWrapper<BookingOrder> wrapper = new LambdaQueryWrapper<BookingOrder>()
                .eq(BookingOrder::getUserId, loginUser.getUserId())
                .orderByDesc(BookingOrder::getCreatedAt);

        if (status != null && !status.isBlank()) {
            wrapper.eq(BookingOrder::getStatus, status);
        }

        return bookingOrderMapper.selectList(wrapper).stream()
                .map(this::toVO)
                .toList();
    }

    private ResourceSchedule getOpenSchedule(Long scheduleId) {
        ResourceSchedule schedule = resourceScheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new BusinessException(ErrorCode.SCHEDULE_NOT_FOUND);
        }
        if (!Integer.valueOf(SCHEDULE_STATUS_OPEN).equals(schedule.getStatus())) {
            throw new BusinessException(ErrorCode.INVALID_STATUS);
        }
        if (schedule.getAvailableCount() <= 0) {
            throw new BusinessException(ErrorCode.CAPACITY_FULL);
        }
        return schedule;
    }

    private void ensureNotBooked(Long userId, Long scheduleId) {
        Long count = bookingOrderMapper.selectCount(
                new LambdaQueryWrapper<BookingOrder>()
                        .eq(BookingOrder::getUserId, userId)
                        .eq(BookingOrder::getScheduleId, scheduleId)
                        .eq(BookingOrder::getStatus, STATUS_BOOKED)
        );
        if (count > 0) {
            throw new BusinessException(ErrorCode.DUPLICATE_BOOKING);
        }
    }

    private BookingOrder getOwnedBooking(Long bookingId, Long userId) {
        BookingOrder bookingOrder = bookingOrderMapper.selectById(bookingId);
        if (bookingOrder == null) {
            throw new BusinessException(ErrorCode.BOOKING_NOT_FOUND);
        }
        if (!userId.equals(bookingOrder.getUserId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
        return bookingOrder;
    }

    private String generateBookingNo() {
        return "BK" + UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase();
    }

    private BookingOrderVO toVO(BookingOrder bookingOrder) {
        return BookingOrderVO.builder()
                .id(bookingOrder.getId())
                .bookingNo(bookingOrder.getBookingNo())
                .userId(bookingOrder.getUserId())
                .resourceId(bookingOrder.getResourceId())
                .scheduleId(bookingOrder.getScheduleId())
                .status(bookingOrder.getStatus())
                .cancelReason(bookingOrder.getCancelReason())
                .bookedAt(bookingOrder.getBookedAt())
                .cancelledAt(bookingOrder.getCancelledAt())
                .createdAt(bookingOrder.getCreatedAt())
                .updatedAt(bookingOrder.getUpdatedAt())
                .build();
    }
}

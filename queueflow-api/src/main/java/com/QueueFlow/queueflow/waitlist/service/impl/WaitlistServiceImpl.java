package com.QueueFlow.queueflow.waitlist.service.impl;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.notification.service.NotificationService;
import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.QueueFlow.queueflow.schedule.mapper.ResourceScheduleMapper;
import com.QueueFlow.queueflow.waitlist.dto.WaitlistJoinRequest;
import com.QueueFlow.queueflow.waitlist.entity.WaitlistRecord;
import com.QueueFlow.queueflow.waitlist.mapper.WaitlistRecordMapper;
import com.QueueFlow.queueflow.waitlist.service.WaitlistService;
import com.QueueFlow.queueflow.waitlist.vo.WaitlistRecordVO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WaitlistServiceImpl implements WaitlistService {

    private static final int SCHEDULE_STATUS_OPEN = 1;
    private static final String STATUS_WAITING = "WAITING";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String NOTIFY_WAITLIST_JOINED = "WAITLIST_JOINED";

    private final WaitlistRecordMapper waitlistRecordMapper;
    private final ResourceScheduleMapper resourceScheduleMapper;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public WaitlistRecordVO join(WaitlistJoinRequest request, LoginUser loginUser) {
        ResourceSchedule schedule = getJoinableFullSchedule(request.getScheduleId());
        ensureNotWaiting(loginUser.getUserId(), schedule.getId());

        LocalDateTime now = LocalDateTime.now();
        WaitlistRecord record = new WaitlistRecord();
        record.setUserId(loginUser.getUserId());
        record.setResourceId(schedule.getResourceId());
        record.setScheduleId(schedule.getId());
        record.setQueueNo(nextQueueNo(schedule.getId()));
        record.setStatus(STATUS_WAITING);
        record.setCreatedAt(now);
        record.setUpdatedAt(now);
        waitlistRecordMapper.insert(record);
        notificationService.createSentNotification(
                loginUser.getUserId(),
                NOTIFY_WAITLIST_JOINED,
                "Waitlist joined",
                "You have joined the waitlist. Your queue number is " + record.getQueueNo() + "."
        );

        return toVO(record);
    }

    @Override
    public void cancel(Long waitlistId, LoginUser loginUser) {
        WaitlistRecord record = getOwnedWaitlist(waitlistId, loginUser.getUserId());
        if (!STATUS_WAITING.equals(record.getStatus())) {
            throw new BusinessException(ErrorCode.INVALID_STATUS);
        }

        record.setStatus(STATUS_CANCELLED);
        record.setUpdatedAt(LocalDateTime.now());
        waitlistRecordMapper.updateById(record);
    }

    @Override
    public List<WaitlistRecordVO> listMine(String status, LoginUser loginUser) {
        LambdaQueryWrapper<WaitlistRecord> wrapper = new LambdaQueryWrapper<WaitlistRecord>()
                .eq(WaitlistRecord::getUserId, loginUser.getUserId())
                .orderByDesc(WaitlistRecord::getCreatedAt);

        if (status != null && !status.isBlank()) {
            wrapper.eq(WaitlistRecord::getStatus, status);
        }

        return waitlistRecordMapper.selectList(wrapper).stream()
                .map(this::toVO)
                .toList();
    }

    private ResourceSchedule getJoinableFullSchedule(Long scheduleId) {
        ResourceSchedule schedule = resourceScheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new BusinessException(ErrorCode.SCHEDULE_NOT_FOUND);
        }
        if (!Integer.valueOf(SCHEDULE_STATUS_OPEN).equals(schedule.getStatus())) {
            throw new BusinessException(ErrorCode.INVALID_STATUS);
        }
        if (schedule.getAvailableCount() > 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR.getCode(), "schedule is not full, please book directly");
        }
        return schedule;
    }

    private void ensureNotWaiting(Long userId, Long scheduleId) {
        Long count = waitlistRecordMapper.selectCount(
                new LambdaQueryWrapper<WaitlistRecord>()
                        .eq(WaitlistRecord::getUserId, userId)
                        .eq(WaitlistRecord::getScheduleId, scheduleId)
                        .eq(WaitlistRecord::getStatus, STATUS_WAITING)
        );
        if (count > 0) {
            throw new BusinessException(ErrorCode.DUPLICATE_WAITLIST);
        }
    }

    private Integer nextQueueNo(Long scheduleId) {
        WaitlistRecord last = waitlistRecordMapper.selectOne(
                new LambdaQueryWrapper<WaitlistRecord>()
                        .eq(WaitlistRecord::getScheduleId, scheduleId)
                        .orderByDesc(WaitlistRecord::getQueueNo)
                        .last("LIMIT 1")
        );
        return last == null ? 1 : last.getQueueNo() + 1;
    }

    private WaitlistRecord getOwnedWaitlist(Long waitlistId, Long userId) {
        WaitlistRecord record = waitlistRecordMapper.selectById(waitlistId);
        if (record == null) {
            throw new BusinessException(ErrorCode.WAITLIST_NOT_FOUND);
        }
        if (!userId.equals(record.getUserId())) {
            throw new BusinessException(ErrorCode.FORBIDDEN);
        }
        return record;
    }

    private WaitlistRecordVO toVO(WaitlistRecord record) {
        return WaitlistRecordVO.builder()
                .id(record.getId())
                .userId(record.getUserId())
                .resourceId(record.getResourceId())
                .scheduleId(record.getScheduleId())
                .queueNo(record.getQueueNo())
                .status(record.getStatus())
                .createdAt(record.getCreatedAt())
                .updatedAt(record.getUpdatedAt())
                .build();
    }
}

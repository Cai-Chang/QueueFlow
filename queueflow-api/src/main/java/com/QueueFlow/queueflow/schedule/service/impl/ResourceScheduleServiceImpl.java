package com.QueueFlow.queueflow.schedule.service.impl;

import com.QueueFlow.queueflow.common.cache.CacheService;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.resource.entity.BookingResource;
import com.QueueFlow.queueflow.resource.mapper.BookingResourceMapper;
import com.QueueFlow.queueflow.schedule.dto.ScheduleCreateRequest;
import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.QueueFlow.queueflow.schedule.mapper.ResourceScheduleMapper;
import com.QueueFlow.queueflow.schedule.service.ResourceScheduleService;
import com.QueueFlow.queueflow.schedule.vo.ScheduleVO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ResourceScheduleServiceImpl implements ResourceScheduleService {

    private static final int STATUS_OPEN = 1;
    private static final int STATUS_CLOSED = 0;
    private static final int RESOURCE_STATUS_ENABLED = 1;
    private static final Duration CACHE_TTL = Duration.ofMinutes(5);

    private final ResourceScheduleMapper resourceScheduleMapper;
    private final BookingResourceMapper bookingResourceMapper;
    private final CacheService cacheService;

    @Override
    public ScheduleVO create(ScheduleCreateRequest request) {
        validateTimeRange(request);
        ensureResourceEnabled(request.getResourceId());
        ensureScheduleSlotNotExists(request);

        LocalDateTime now = LocalDateTime.now();

        ResourceSchedule schedule = new ResourceSchedule();
        schedule.setResourceId(request.getResourceId());
        schedule.setScheduleDate(request.getDate());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setCapacity(request.getCapacity());
        schedule.setAvailableCount(request.getCapacity());
        schedule.setStatus(STATUS_OPEN);
        schedule.setVersion(0);
        schedule.setCreatedAt(now);
        schedule.setUpdatedAt(now);
        resourceScheduleMapper.insert(schedule);
        evictScheduleListCache(request.getResourceId(), request.getDate());

        return toVO(schedule);
    }

    @Override
    public void close(Long scheduleId) {
        ResourceSchedule schedule = getExistingSchedule(scheduleId);
        schedule.setStatus(STATUS_CLOSED);
        schedule.setUpdatedAt(LocalDateTime.now());
        resourceScheduleMapper.updateById(schedule);
        evictScheduleListCache(schedule.getResourceId(), schedule.getScheduleDate());
    }

    @Override
    public List<ScheduleVO> listByResourceAndDate(Long resourceId, LocalDate date) {
        ensureResourceEnabled(resourceId);
        String key = scheduleListKey(resourceId, date);
        OptionalScheduleList cached = cacheService.get(key)
                .filter(OptionalScheduleList.class::isInstance)
                .map(OptionalScheduleList.class::cast)
                .orElse(null);
        if (cached != null) {
            return cached.schedules();
        }

        List<ScheduleVO> schedules = resourceScheduleMapper.selectList(
                        new LambdaQueryWrapper<ResourceSchedule>()
                                .eq(ResourceSchedule::getResourceId, resourceId)
                                .eq(ResourceSchedule::getScheduleDate, date)
                                .eq(ResourceSchedule::getStatus, STATUS_OPEN)
                                .orderByAsc(ResourceSchedule::getStartTime)
                )
                .stream()
                .map(this::toVO)
                .toList();
        cacheService.set(key, new OptionalScheduleList(schedules), CACHE_TTL);
        return schedules;
    }

    private void validateTimeRange(ScheduleCreateRequest request) {
        if (!request.getStartTime().isBefore(request.getEndTime())) {
            throw new BusinessException(ErrorCode.PARAM_ERROR.getCode(), "startTime must be before endTime");
        }
    }

    private void ensureResourceEnabled(Long resourceId) {
        BookingResource resource = bookingResourceMapper.selectById(resourceId);
        if (resource == null || !Integer.valueOf(RESOURCE_STATUS_ENABLED).equals(resource.getStatus())) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }
    }

    private void ensureScheduleSlotNotExists(ScheduleCreateRequest request) {
        Long count = resourceScheduleMapper.selectCount(
                new LambdaQueryWrapper<ResourceSchedule>()
                        .eq(ResourceSchedule::getResourceId, request.getResourceId())
                        .eq(ResourceSchedule::getScheduleDate, request.getDate())
                        .eq(ResourceSchedule::getStartTime, request.getStartTime())
                        .eq(ResourceSchedule::getEndTime, request.getEndTime())
        );
        if (count > 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR.getCode(), "schedule slot already exists");
        }
    }

    private ResourceSchedule getExistingSchedule(Long scheduleId) {
        ResourceSchedule schedule = resourceScheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new BusinessException(ErrorCode.SCHEDULE_NOT_FOUND);
        }
        return schedule;
    }

    private ScheduleVO toVO(ResourceSchedule schedule) {
        return ScheduleVO.builder()
                .id(schedule.getId())
                .resourceId(schedule.getResourceId())
                .date(schedule.getScheduleDate())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .capacity(schedule.getCapacity())
                .availableCount(schedule.getAvailableCount())
                .status(schedule.getStatus())
                .version(schedule.getVersion())
                .createdAt(schedule.getCreatedAt())
                .updatedAt(schedule.getUpdatedAt())
                .build();
    }

    private void evictScheduleListCache(Long resourceId, LocalDate date) {
        cacheService.delete(scheduleListKey(resourceId, date));
    }

    private String scheduleListKey(Long resourceId, LocalDate date) {
        return "queueflow:schedule:list:resource=" + resourceId + ":date=" + date;
    }

    private record OptionalScheduleList(List<ScheduleVO> schedules) {
    }
}

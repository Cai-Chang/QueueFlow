package com.QueueFlow.queueflow.schedule.service;

import com.QueueFlow.queueflow.schedule.dto.ScheduleCreateRequest;
import com.QueueFlow.queueflow.schedule.vo.ScheduleVO;

import java.time.LocalDate;
import java.util.List;

public interface ResourceScheduleService {

    ScheduleVO create(ScheduleCreateRequest request);

    void close(Long scheduleId);

    List<ScheduleVO> listByResourceAndDate(Long resourceId, LocalDate date);
}

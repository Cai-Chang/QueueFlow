package com.QueueFlow.queueflow.schedule.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@Builder
public class ScheduleVO {

    private Long id;

    private Long resourceId;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime startTime;

    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime endTime;

    private Integer capacity;

    private Integer availableCount;

    private Integer status;

    private Integer version;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

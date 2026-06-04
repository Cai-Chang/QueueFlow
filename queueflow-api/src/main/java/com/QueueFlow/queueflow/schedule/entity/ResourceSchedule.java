package com.QueueFlow.queueflow.schedule.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@TableName("resource_schedule")
public class ResourceSchedule {

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long resourceId;

    private LocalDate scheduleDate;

    private LocalTime startTime;

    private LocalTime endTime;

    private Integer capacity;

    private Integer availableCount;

    private Integer status;

    private Integer version;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

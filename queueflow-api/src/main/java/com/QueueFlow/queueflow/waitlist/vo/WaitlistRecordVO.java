package com.QueueFlow.queueflow.waitlist.vo;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class WaitlistRecordVO {

    private Long id;

    private Long userId;

    private Long resourceId;

    private Long scheduleId;

    private Integer queueNo;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

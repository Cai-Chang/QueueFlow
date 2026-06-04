package com.QueueFlow.queueflow.notification.vo;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class NotificationVO {

    private Long id;

    private Long userId;

    private String type;

    private String title;

    private String content;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime sentAt;
}

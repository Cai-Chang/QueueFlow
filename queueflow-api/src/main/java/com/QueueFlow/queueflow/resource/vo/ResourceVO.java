package com.QueueFlow.queueflow.resource.vo;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ResourceVO {

    private Long id;

    private String name;

    private String type;

    private String description;

    private String location;

    private Integer status;

    private Long createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

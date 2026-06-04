package com.QueueFlow.queueflow.waitlist.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("waitlist_record")
public class WaitlistRecord {

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    private Long userId;

    private Long resourceId;

    private Long scheduleId;

    private Integer queueNo;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

package com.QueueFlow.queueflow.operation.service.impl;

import com.QueueFlow.queueflow.operation.entity.OperationLogRecord;
import com.QueueFlow.queueflow.operation.mapper.OperationLogMapper;
import com.QueueFlow.queueflow.operation.service.OperationLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class OperationLogServiceImpl implements OperationLogService {

    private final OperationLogMapper operationLogMapper;

    @Override
    public void record(Long userId, String operationType, String targetType, Long targetId, String requestIp, String detail) {
        try {
            OperationLogRecord record = new OperationLogRecord();
            record.setUserId(userId);
            record.setOperationType(operationType);
            record.setTargetType(targetType);
            record.setTargetId(targetId);
            record.setRequestIp(requestIp);
            record.setDetail(detail);
            record.setCreatedAt(LocalDateTime.now());
            operationLogMapper.insert(record);
        } catch (RuntimeException e) {
            log.warn("Operation log insert failed. operationType={}, targetType={}, error={}",
                    operationType, targetType, e.getMessage());
        }
    }
}

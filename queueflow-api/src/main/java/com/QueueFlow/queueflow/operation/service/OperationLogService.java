package com.QueueFlow.queueflow.operation.service;

public interface OperationLogService {

    void record(Long userId, String operationType, String targetType, Long targetId, String requestIp, String detail);
}

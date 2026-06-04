package com.QueueFlow.queueflow.operation.mapper;

import com.QueueFlow.queueflow.operation.entity.OperationLogRecord;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface OperationLogMapper extends BaseMapper<OperationLogRecord> {
}

package com.QueueFlow.queueflow.schedule.mapper;

import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ResourceScheduleMapper extends BaseMapper<ResourceSchedule> {

    @Update("""
            UPDATE resource_schedule
            SET available_count = available_count - 1,
                version = version + 1,
                updated_at = NOW()
            WHERE id = #{scheduleId}
              AND status = 1
              AND available_count > 0
              AND version = #{version}
            """)
    int decreaseAvailableCount(@Param("scheduleId") Long scheduleId, @Param("version") Integer version);

    @Update("""
            UPDATE resource_schedule
            SET available_count = available_count + 1,
                updated_at = NOW()
            WHERE id = #{scheduleId}
              AND available_count < capacity
            """)
    int increaseAvailableCount(@Param("scheduleId") Long scheduleId);
}

package com.QueueFlow.queueflow.schedule.controller;

import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.operation.annotation.OperationLog;
import com.QueueFlow.queueflow.schedule.dto.ScheduleCreateRequest;
import com.QueueFlow.queueflow.schedule.service.ResourceScheduleService;
import com.QueueFlow.queueflow.schedule.vo.ScheduleVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Schedule", description = "Resource schedule management and query")
public class ResourceScheduleController {

    private final ResourceScheduleService resourceScheduleService;

    @PostMapping("/api/admin/schedules")
    @PreAuthorize("hasRole('ADMIN')")
    @OperationLog(operationType = "CREATE_SCHEDULE", targetType = "RESOURCE_SCHEDULE")
    @Operation(summary = "Admin creates resource schedule")
    public Result<ScheduleVO> create(@Valid @RequestBody ScheduleCreateRequest request) {
        return Result.success(resourceScheduleService.create(request));
    }

    @PatchMapping("/api/admin/schedules/{scheduleId}/close")
    @PreAuthorize("hasRole('ADMIN')")
    @OperationLog(operationType = "CLOSE_SCHEDULE", targetType = "RESOURCE_SCHEDULE")
    @Operation(summary = "Admin closes resource schedule")
    public Result<Void> close(@PathVariable Long scheduleId) {
        resourceScheduleService.close(scheduleId);
        return Result.success();
    }

    @GetMapping("/api/resources/{resourceId}/schedules")
    @Operation(summary = "Query schedules by resource and date")
    public Result<List<ScheduleVO>> list(
            @PathVariable Long resourceId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date
    ) {
        return Result.success(resourceScheduleService.listByResourceAndDate(resourceId, date));
    }
}

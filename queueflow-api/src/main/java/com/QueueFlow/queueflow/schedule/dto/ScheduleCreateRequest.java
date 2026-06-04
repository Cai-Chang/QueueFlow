package com.QueueFlow.queueflow.schedule.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Schema(description = "Schedule create request")
public class ScheduleCreateRequest {

    @Schema(description = "Resource ID", example = "1")
    @NotNull(message = "resourceId must not be null")
    private Long resourceId;

    @Schema(description = "Schedule date", example = "2026-06-01")
    @NotNull(message = "date must not be null")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    @Schema(description = "Start time", example = "09:00:00")
    @NotNull(message = "startTime must not be null")
    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime startTime;

    @Schema(description = "End time", example = "10:00:00")
    @NotNull(message = "endTime must not be null")
    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime endTime;

    @Schema(description = "Capacity", example = "20")
    @NotNull(message = "capacity must not be null")
    @Min(value = 1, message = "capacity must be greater than 0")
    private Integer capacity;
}

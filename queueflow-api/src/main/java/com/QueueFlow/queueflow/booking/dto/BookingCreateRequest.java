package com.QueueFlow.queueflow.booking.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Booking create request")
public class BookingCreateRequest {

    @Schema(description = "Schedule ID", example = "1")
    @NotNull(message = "scheduleId must not be null")
    private Long scheduleId;
}

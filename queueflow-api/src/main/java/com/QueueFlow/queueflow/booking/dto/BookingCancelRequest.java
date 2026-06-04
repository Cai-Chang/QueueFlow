package com.QueueFlow.queueflow.booking.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Booking cancel request")
public class BookingCancelRequest {

    @Schema(description = "Cancel reason", example = "change of plan")
    @Size(max = 255, message = "cancelReason length must not exceed 255")
    private String cancelReason;
}

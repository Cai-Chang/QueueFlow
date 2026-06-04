package com.QueueFlow.queueflow.waitlist.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Waitlist join request")
public class WaitlistJoinRequest {

    @Schema(description = "Schedule ID", example = "1")
    @NotNull(message = "scheduleId must not be null")
    private Long scheduleId;
}

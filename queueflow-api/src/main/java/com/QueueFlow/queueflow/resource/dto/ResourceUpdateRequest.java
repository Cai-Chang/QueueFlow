package com.QueueFlow.queueflow.resource.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Resource update request")
public class ResourceUpdateRequest {

    @Schema(description = "Resource name", example = "General Clinic Room 2")
    @NotBlank(message = "name must not be blank")
    @Size(max = 100, message = "name length must not exceed 100")
    private String name;

    @Schema(description = "Resource type", example = "ROOM")
    @NotBlank(message = "type must not be blank")
    @Size(max = 30, message = "type length must not exceed 30")
    private String type;

    @Schema(description = "Resource description", example = "Updated room")
    @Size(max = 500, message = "description length must not exceed 500")
    private String description;

    @Schema(description = "Location", example = "Building A 3F")
    @Size(max = 200, message = "location length must not exceed 200")
    private String location;
}

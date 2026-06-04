package com.QueueFlow.queueflow.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "Login request")
public class LoginRequest {

    @Schema(description = "Username", example = "admin")
    @NotBlank(message = "username must not be blank")
    private String username;

    @Schema(description = "Password", example = "Admin123456")
    @NotBlank(message = "password must not be blank")
    private String password;
}

package com.QueueFlow.queueflow.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Register request")
public class RegisterRequest {

    @Schema(description = "Username", example = "test010")
    @NotBlank(message = "username must not be blank")
    @Size(min = 3, max = 50, message = "username length must be between 3 and 50")
    private String username;

    @Schema(description = "Password", example = "123456")
    @NotBlank(message = "password must not be blank")
    @Size(min = 6, max = 30, message = "password length must be between 6 and 30")
    private String password;

    @Schema(description = "Phone number", example = "13800000010")
    @NotBlank(message = "phone must not be blank")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "phone format is invalid")
    private String phone;

    @Schema(description = "Email", example = "test010@example.com")
    @Email(message = "email format is invalid")
    private String email;
}

package com.QueueFlow.queueflow.auth.controller;

import com.QueueFlow.queueflow.auth.dto.LoginRequest;
import com.QueueFlow.queueflow.auth.dto.RegisterRequest;
import com.QueueFlow.queueflow.auth.service.AuthService;
import com.QueueFlow.queueflow.auth.vo.LoginResponse;
import com.QueueFlow.queueflow.common.ratelimit.LimitKeyType;
import com.QueueFlow.queueflow.common.ratelimit.RateLimit;
import com.QueueFlow.queueflow.common.result.Result;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Auth", description = "User registration and login")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register user")
    public Result<Void> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return Result.success();
    }

    @PostMapping("/login")
    @RateLimit(keyPrefix = "auth:login", limit = 10, windowSeconds = 60, keyType = LimitKeyType.IP)
    @Operation(summary = "Login and return JWT")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return Result.success(authService.login(request));
    }
}

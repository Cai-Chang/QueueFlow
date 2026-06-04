package com.QueueFlow.queueflow.notification.controller;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.notification.service.NotificationService;
import com.QueueFlow.queueflow.notification.vo.NotificationVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Notification", description = "User notification query")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/api/users/me/notifications")
    @Operation(summary = "Query my notifications")
    public Result<List<NotificationVO>> listMine(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(notificationService.listMine(status, loginUser));
    }
}

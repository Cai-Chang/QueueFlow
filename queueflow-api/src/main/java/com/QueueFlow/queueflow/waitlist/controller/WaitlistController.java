package com.QueueFlow.queueflow.waitlist.controller;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.waitlist.dto.WaitlistJoinRequest;
import com.QueueFlow.queueflow.waitlist.service.WaitlistService;
import com.QueueFlow.queueflow.waitlist.vo.WaitlistRecordVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Waitlist", description = "Waitlist queue management")
public class WaitlistController {

    private final WaitlistService waitlistService;

    @PostMapping("/api/waitlists")
    @Operation(summary = "Join waitlist")
    public Result<WaitlistRecordVO> join(
            @Valid @RequestBody WaitlistJoinRequest request,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(waitlistService.join(request, loginUser));
    }

    @PostMapping("/api/waitlists/{waitlistId}/cancel")
    @Operation(summary = "Cancel waitlist")
    public Result<Void> cancel(
            @PathVariable Long waitlistId,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        waitlistService.cancel(waitlistId, loginUser);
        return Result.success();
    }

    @GetMapping("/api/users/me/waitlists")
    @Operation(summary = "Query my waitlist records")
    public Result<List<WaitlistRecordVO>> listMine(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(waitlistService.listMine(status, loginUser));
    }
}

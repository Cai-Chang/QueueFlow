package com.QueueFlow.queueflow.resource.controller;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.operation.annotation.OperationLog;
import com.QueueFlow.queueflow.resource.dto.ResourceCreateRequest;
import com.QueueFlow.queueflow.resource.dto.ResourceUpdateRequest;
import com.QueueFlow.queueflow.resource.service.BookingResourceService;
import com.QueueFlow.queueflow.resource.vo.ResourceVO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Resource", description = "Booking resource management and query")
public class BookingResourceController {

    private final BookingResourceService bookingResourceService;

    @PostMapping("/api/admin/resources")
    @PreAuthorize("hasRole('ADMIN')")
    @OperationLog(operationType = "CREATE_RESOURCE", targetType = "BOOKING_RESOURCE")
    @Operation(summary = "Admin creates booking resource")
    public Result<ResourceVO> create(
            @Valid @RequestBody ResourceCreateRequest request,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(bookingResourceService.create(request, loginUser));
    }

    @PutMapping("/api/admin/resources/{resourceId}")
    @PreAuthorize("hasRole('ADMIN')")
    @OperationLog(operationType = "UPDATE_RESOURCE", targetType = "BOOKING_RESOURCE")
    @Operation(summary = "Admin updates booking resource")
    public Result<ResourceVO> update(
            @PathVariable Long resourceId,
            @Valid @RequestBody ResourceUpdateRequest request
    ) {
        return Result.success(bookingResourceService.update(resourceId, request));
    }

    @PatchMapping("/api/admin/resources/{resourceId}/disable")
    @PreAuthorize("hasRole('ADMIN')")
    @OperationLog(operationType = "DISABLE_RESOURCE", targetType = "BOOKING_RESOURCE")
    @Operation(summary = "Admin disables booking resource")
    public Result<Void> disable(@PathVariable Long resourceId) {
        bookingResourceService.disable(resourceId);
        return Result.success();
    }

    @GetMapping("/api/resources")
    @Operation(summary = "Query enabled booking resources")
    public Result<List<ResourceVO>> list(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String keyword
    ) {
        return Result.success(bookingResourceService.list(type, keyword));
    }

    @GetMapping("/api/resources/{resourceId}")
    @Operation(summary = "Query booking resource detail")
    public Result<ResourceVO> detail(@PathVariable Long resourceId) {
        return Result.success(bookingResourceService.getDetail(resourceId));
    }
}

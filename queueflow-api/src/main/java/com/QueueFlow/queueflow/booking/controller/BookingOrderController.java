package com.QueueFlow.queueflow.booking.controller;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.booking.dto.BookingCancelRequest;
import com.QueueFlow.queueflow.booking.dto.BookingCreateRequest;
import com.QueueFlow.queueflow.booking.service.BookingOrderService;
import com.QueueFlow.queueflow.booking.vo.BookingOrderVO;
import com.QueueFlow.queueflow.common.ratelimit.LimitKeyType;
import com.QueueFlow.queueflow.common.ratelimit.RateLimit;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.operation.annotation.OperationLog;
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
@Tag(name = "Booking", description = "Booking creation, cancellation and query")
public class BookingOrderController {

    private final BookingOrderService bookingOrderService;

    @PostMapping("/api/bookings")
    @RateLimit(keyPrefix = "booking:create", limit = 5, windowSeconds = 60, keyType = LimitKeyType.USER)
    @OperationLog(operationType = "CREATE_BOOKING", targetType = "BOOKING_ORDER")
    @Operation(summary = "Create booking")
    public Result<BookingOrderVO> create(
            @Valid @RequestBody BookingCreateRequest request,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(bookingOrderService.create(request, loginUser));
    }

    @PostMapping("/api/bookings/{bookingId}/cancel")
    @OperationLog(operationType = "CANCEL_BOOKING", targetType = "BOOKING_ORDER")
    @Operation(summary = "Cancel booking")
    public Result<Void> cancel(
            @PathVariable Long bookingId,
            @Valid @RequestBody BookingCancelRequest request,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        bookingOrderService.cancel(bookingId, request, loginUser);
        return Result.success();
    }

    @GetMapping("/api/bookings/{bookingId}")
    @Operation(summary = "Query booking detail")
    public Result<BookingOrderVO> detail(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(bookingOrderService.getDetail(bookingId, loginUser));
    }

    @GetMapping("/api/users/me/bookings")
    @Operation(summary = "Query my bookings")
    public Result<List<BookingOrderVO>> listMine(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal LoginUser loginUser
    ) {
        return Result.success(bookingOrderService.listMine(status, loginUser));
    }
}

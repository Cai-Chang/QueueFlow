package com.QueueFlow.queueflow.common.result;

import lombok.Getter;

@Getter
public enum ErrorCode {

    SUCCESS(0, "success"),

    PARAM_ERROR(40000, "parameter error"),
    UNAUTHORIZED(40100, "unauthorized or token expired"),
    FORBIDDEN(40300, "forbidden"),
    NOT_FOUND(40400, "resource not found"),
    TOO_MANY_REQUESTS(42900, "too many requests"),
    SYSTEM_ERROR(50000, "system error"),

    USER_NOT_FOUND(10001, "user not found"),
    USER_DISABLED(10002, "user disabled"),
    PASSWORD_ERROR(10003, "username or password error"),

    RESOURCE_NOT_FOUND(20001, "booking resource not found"),
    SCHEDULE_NOT_FOUND(20002, "schedule not found"),
    CAPACITY_FULL(20003, "schedule capacity is full"),
    DUPLICATE_BOOKING(20004, "duplicate booking"),
    BOOKING_NOT_FOUND(20005, "booking order not found"),
    INVALID_STATUS(20006, "invalid status"),
    WAITLIST_NOT_FOUND(30001, "waitlist record not found"),
    DUPLICATE_WAITLIST(30002, "duplicate waitlist record");

    private final Integer code;
    private final String message;

    ErrorCode(Integer code, String message) {
        this.code = code;
        this.message = message;
    }
}

package com.QueueFlow.queueflow.operation.aspect;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.common.web.RequestIpUtil;
import com.QueueFlow.queueflow.operation.annotation.OperationLog;
import com.QueueFlow.queueflow.operation.service.OperationLogService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class OperationLogAspect {

    private final OperationLogService operationLogService;
    private final ObjectMapper objectMapper;

    @AfterReturning(pointcut = "@annotation(operationLog)", returning = "result")
    public void afterReturning(JoinPoint joinPoint, OperationLog operationLog, Object result) {
        if (result instanceof Result<?> response && response.getCode() != 0) {
            return;
        }

        Long userId = currentUserId();
        Long targetId = extractTargetId(result);
        String requestIp = currentRequestIp();
        String detail = buildDetail(joinPoint);

        operationLogService.record(
                userId,
                operationLog.operationType(),
                operationLog.targetType(),
                targetId,
                requestIp,
                detail
        );
    }

    private Long currentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof LoginUser loginUser) {
            return loginUser.getUserId();
        }
        return null;
    }

    private Long extractTargetId(Object result) {
        if (result instanceof Result<?> response && response.getData() != null) {
            try {
                Object id = response.getData().getClass().getMethod("getId").invoke(response.getData());
                if (id instanceof Long longId) {
                    return longId;
                }
            } catch (ReflectiveOperationException ignored) {
                return null;
            }
        }
        return null;
    }

    private String currentRequestIp() {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return null;
        }

        HttpServletRequest request = attributes.getRequest();
        return RequestIpUtil.getClientIp(request);
    }

    private String buildDetail(JoinPoint joinPoint) {
        try {
            String detail = objectMapper.writeValueAsString(joinPoint.getArgs());
            return detail.length() > 1000 ? detail.substring(0, 1000) : detail;
        } catch (JsonProcessingException e) {
            log.warn("Operation log detail serialization failed. error={}", e.getMessage());
            return null;
        }
    }
}

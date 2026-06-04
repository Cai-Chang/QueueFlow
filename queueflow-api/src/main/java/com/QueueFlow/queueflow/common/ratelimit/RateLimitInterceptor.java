package com.QueueFlow.queueflow.common.ratelimit;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.common.web.RequestIpUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Duration;

@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimitInterceptor implements HandlerInterceptor {

    private final RedisTemplate<String, Object> redisTemplate;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        RateLimit rateLimit = handlerMethod.getMethodAnnotation(RateLimit.class);
        if (rateLimit == null) {
            return true;
        }

        String identity = resolveIdentity(request, rateLimit.keyType());
        String key = "queueflow:rate-limit:" + rateLimit.keyPrefix() + ":" + identity;

        try {
            Long count = redisTemplate.opsForValue().increment(key);
            if (count != null && count == 1L) {
                redisTemplate.expire(key, Duration.ofSeconds(rateLimit.windowSeconds()));
            }
            if (count != null && count > rateLimit.limit()) {
                throw new BusinessException(ErrorCode.TOO_MANY_REQUESTS);
            }
        } catch (BusinessException e) {
            throw e;
        } catch (RuntimeException e) {
            log.warn("Redis rate limit failed, request allowed. key={}, error={}", key, e.getMessage());
        }

        return true;
    }

    private String resolveIdentity(HttpServletRequest request, LimitKeyType keyType) {
        if (keyType == LimitKeyType.USER) {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getPrincipal() instanceof LoginUser loginUser) {
                return String.valueOf(loginUser.getUserId());
            }
        }
        return RequestIpUtil.getClientIp(request);
    }
}

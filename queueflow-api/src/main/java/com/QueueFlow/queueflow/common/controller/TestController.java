package com.QueueFlow.queueflow.common.controller;

import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.common.result.Result;
import com.QueueFlow.queueflow.user.mapper.UserAccountMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {

    private final UserAccountMapper userAccountMapper;

    @GetMapping("/success")
    public Result<String> success() {
        return Result.success("QueueFlow common response works");
    }

    @GetMapping("/business-error")
    public Result<String> businessError() {
        throw new BusinessException(ErrorCode.PARAM_ERROR);
    }

    @PostMapping("/validate")
    public Result<String> validate(@RequestBody @Valid TestRequest request) {
        return Result.success("validation passed: " + request.getName());
    }

    @GetMapping("/db/user-count")
    public Result<Long> userCount() {
        return Result.success(userAccountMapper.selectCount(null));
    }

    @Data
    static class TestRequest {

        @NotBlank(message = "name must not be blank")
        private String name;
    }
}

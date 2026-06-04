package com.QueueFlow.queueflow.auth.service;

import com.QueueFlow.queueflow.auth.dto.LoginRequest;
import com.QueueFlow.queueflow.auth.dto.RegisterRequest;
import com.QueueFlow.queueflow.auth.vo.LoginResponse;

public interface AuthService {
    
    /**
     * 用户注册
     * @param request 注册请求信息
     */
    void register(RegisterRequest request);

    /**
     * 用户登录
     * @param request 登录请求信息
     * @return 包含 Token 的响应对象
     */
    LoginResponse login(LoginRequest request);
}

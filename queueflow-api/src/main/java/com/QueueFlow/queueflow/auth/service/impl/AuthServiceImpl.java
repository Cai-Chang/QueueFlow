package com.QueueFlow.queueflow.auth.service.impl;

import com.QueueFlow.queueflow.auth.dto.LoginRequest;
import com.QueueFlow.queueflow.auth.dto.RegisterRequest;
import com.QueueFlow.queueflow.auth.service.AuthService;
import com.QueueFlow.queueflow.auth.util.JwtUtil;
import com.QueueFlow.queueflow.auth.vo.LoginResponse;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.user.entity.UserAccount;
import com.QueueFlow.queueflow.user.entity.UserRole;
import com.QueueFlow.queueflow.user.mapper.UserAccountMapper;
import com.QueueFlow.queueflow.user.mapper.UserRoleMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final int USER_STATUS_NORMAL = 1;
    private static final String DEFAULT_ROLE = "USER";

    private final UserAccountMapper userAccountMapper;
    private final UserRoleMapper userRoleMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    @Transactional
    public void register(RegisterRequest request) {
        Long count = userAccountMapper.selectCount(
                new LambdaQueryWrapper<UserAccount>()
                        .eq(UserAccount::getUsername, request.getUsername())
        );
        if (count > 0) {
            throw new BusinessException(40001, "username already exists");
        }

        LocalDateTime now = LocalDateTime.now();

        UserAccount user = new UserAccount();
        user.setUsername(request.getUsername());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setStatus(USER_STATUS_NORMAL);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        userAccountMapper.insert(user);

        UserRole role = new UserRole();
        role.setUserId(user.getId());
        role.setRoleCode(DEFAULT_ROLE);
        role.setCreatedAt(now);
        userRoleMapper.insert(role);
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        UserAccount user = userAccountMapper.selectOne(
                new LambdaQueryWrapper<UserAccount>()
                        .eq(UserAccount::getUsername, request.getUsername())
        );
        if (user == null) {
            throw new BusinessException(ErrorCode.PASSWORD_ERROR);
        }

        if (!Integer.valueOf(USER_STATUS_NORMAL).equals(user.getStatus())) {
            throw new BusinessException(ErrorCode.USER_DISABLED);
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.PASSWORD_ERROR);
        }

        List<String> roles = userRoleMapper.selectList(
                        new LambdaQueryWrapper<UserRole>()
                                .eq(UserRole::getUserId, user.getId())
                )
                .stream()
                .map(UserRole::getRoleCode)
                .toList();

        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), roles);

        return LoginResponse.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .tokenType("Bearer")
                .roles(roles)
                .build();
    }
}

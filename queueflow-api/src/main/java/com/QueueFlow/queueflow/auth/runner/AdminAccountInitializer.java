package com.QueueFlow.queueflow.auth.runner;

import com.QueueFlow.queueflow.user.entity.UserAccount;
import com.QueueFlow.queueflow.user.entity.UserRole;
import com.QueueFlow.queueflow.user.mapper.UserAccountMapper;
import com.QueueFlow.queueflow.user.mapper.UserRoleMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminAccountInitializer implements CommandLineRunner {

    private static final int USER_STATUS_NORMAL = 1;
    private static final String ADMIN_ROLE = "ADMIN";

    private final UserAccountMapper userAccountMapper;
    private final UserRoleMapper userRoleMapper;
    private final PasswordEncoder passwordEncoder;

    @Value("${queueflow.admin.enabled:true}")
    private boolean enabled;

    @Value("${queueflow.admin.username:admin}")
    private String username;

    @Value("${queueflow.admin.password:Admin123456}")
    private String password;

    @Value("${queueflow.admin.phone:13900000000}")
    private String phone;

    @Value("${queueflow.admin.email:admin@example.com}")
    private String email;

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) {
            return;
        }

        UserAccount admin = userAccountMapper.selectOne(
                new LambdaQueryWrapper<UserAccount>()
                        .eq(UserAccount::getUsername, username)
        );

        LocalDateTime now = LocalDateTime.now();
        if (admin == null) {
            admin = new UserAccount();
            admin.setUsername(username);
            admin.setPasswordHash(passwordEncoder.encode(password));
            admin.setPhone(phone);
            admin.setEmail(email);
            admin.setStatus(USER_STATUS_NORMAL);
            admin.setCreatedAt(now);
            admin.setUpdatedAt(now);
            userAccountMapper.insert(admin);
            log.info("Initialized admin account: {}", username);
        }

        Long roleCount = userRoleMapper.selectCount(
                new LambdaQueryWrapper<UserRole>()
                        .eq(UserRole::getUserId, admin.getId())
                        .eq(UserRole::getRoleCode, ADMIN_ROLE)
        );
        if (roleCount == 0) {
            UserRole userRole = new UserRole();
            userRole.setUserId(admin.getId());
            userRole.setRoleCode(ADMIN_ROLE);
            userRole.setCreatedAt(now);
            userRoleMapper.insert(userRole);
            log.info("Assigned ADMIN role to account: {}", username);
        }
    }
}

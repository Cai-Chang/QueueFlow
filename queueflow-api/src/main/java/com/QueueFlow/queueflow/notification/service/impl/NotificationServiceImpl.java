package com.QueueFlow.queueflow.notification.service.impl;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.notification.entity.Notification;
import com.QueueFlow.queueflow.notification.mapper.NotificationMapper;
import com.QueueFlow.queueflow.notification.service.NotificationService;
import com.QueueFlow.queueflow.notification.vo.NotificationVO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private static final String STATUS_SENT = "SENT";

    private final NotificationMapper notificationMapper;

    @Override
    public void createSentNotification(Long userId, String type, String title, String content) {
        LocalDateTime now = LocalDateTime.now();

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setStatus(STATUS_SENT);
        notification.setCreatedAt(now);
        notification.setSentAt(now);

        notificationMapper.insert(notification);
    }

    @Override
    public List<NotificationVO> listMine(String status, LoginUser loginUser) {
        LambdaQueryWrapper<Notification> wrapper = new LambdaQueryWrapper<Notification>()
                .eq(Notification::getUserId, loginUser.getUserId())
                .orderByDesc(Notification::getCreatedAt);

        if (status != null && !status.isBlank()) {
            wrapper.eq(Notification::getStatus, status);
        }

        return notificationMapper.selectList(wrapper).stream()
                .map(this::toVO)
                .toList();
    }

    private NotificationVO toVO(Notification notification) {
        return NotificationVO.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .type(notification.getType())
                .title(notification.getTitle())
                .content(notification.getContent())
                .status(notification.getStatus())
                .createdAt(notification.getCreatedAt())
                .sentAt(notification.getSentAt())
                .build();
    }
}

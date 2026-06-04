package com.QueueFlow.queueflow.notification.service;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.notification.vo.NotificationVO;

import java.util.List;

public interface NotificationService {

    void createSentNotification(Long userId, String type, String title, String content);

    List<NotificationVO> listMine(String status, LoginUser loginUser);
}

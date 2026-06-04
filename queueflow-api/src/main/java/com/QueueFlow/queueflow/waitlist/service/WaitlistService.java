package com.QueueFlow.queueflow.waitlist.service;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.waitlist.dto.WaitlistJoinRequest;
import com.QueueFlow.queueflow.waitlist.vo.WaitlistRecordVO;

import java.util.List;

public interface WaitlistService {

    WaitlistRecordVO join(WaitlistJoinRequest request, LoginUser loginUser);

    void cancel(Long waitlistId, LoginUser loginUser);

    List<WaitlistRecordVO> listMine(String status, LoginUser loginUser);
}

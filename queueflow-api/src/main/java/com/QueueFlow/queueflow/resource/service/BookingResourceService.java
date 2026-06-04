package com.QueueFlow.queueflow.resource.service;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.resource.dto.ResourceCreateRequest;
import com.QueueFlow.queueflow.resource.dto.ResourceUpdateRequest;
import com.QueueFlow.queueflow.resource.vo.ResourceVO;

import java.util.List;

public interface BookingResourceService {

    ResourceVO create(ResourceCreateRequest request, LoginUser loginUser);

    ResourceVO update(Long resourceId, ResourceUpdateRequest request);

    void disable(Long resourceId);

    ResourceVO getDetail(Long resourceId);

    List<ResourceVO> list(String type, String keyword);
}

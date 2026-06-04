package com.QueueFlow.queueflow.resource.service.impl;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import com.QueueFlow.queueflow.common.cache.CacheService;
import com.QueueFlow.queueflow.common.exception.BusinessException;
import com.QueueFlow.queueflow.common.result.ErrorCode;
import com.QueueFlow.queueflow.resource.dto.ResourceCreateRequest;
import com.QueueFlow.queueflow.resource.dto.ResourceUpdateRequest;
import com.QueueFlow.queueflow.resource.entity.BookingResource;
import com.QueueFlow.queueflow.resource.mapper.BookingResourceMapper;
import com.QueueFlow.queueflow.resource.service.BookingResourceService;
import com.QueueFlow.queueflow.resource.vo.ResourceVO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingResourceServiceImpl implements BookingResourceService {

    private static final int STATUS_ENABLED = 1;
    private static final int STATUS_DISABLED = 0;
    private static final Duration CACHE_TTL = Duration.ofMinutes(10);

    private final BookingResourceMapper bookingResourceMapper;
    private final CacheService cacheService;

    @Override
    public ResourceVO create(ResourceCreateRequest request, LoginUser loginUser) {
        LocalDateTime now = LocalDateTime.now();

        BookingResource resource = new BookingResource();
        resource.setName(request.getName());
        resource.setType(request.getType());
        resource.setDescription(request.getDescription());
        resource.setLocation(request.getLocation());
        resource.setStatus(STATUS_ENABLED);
        resource.setCreatedBy(loginUser.getUserId());
        resource.setCreatedAt(now);
        resource.setUpdatedAt(now);
        bookingResourceMapper.insert(resource);
        evictResourceListCache();

        return toVO(resource);
    }

    @Override
    public ResourceVO update(Long resourceId, ResourceUpdateRequest request) {
        BookingResource resource = getExistingResource(resourceId);
        resource.setName(request.getName());
        resource.setType(request.getType());
        resource.setDescription(request.getDescription());
        resource.setLocation(request.getLocation());
        resource.setUpdatedAt(LocalDateTime.now());
        bookingResourceMapper.updateById(resource);
        evictResourceCache(resourceId);
        return toVO(resource);
    }

    @Override
    public void disable(Long resourceId) {
        BookingResource resource = getExistingResource(resourceId);
        resource.setStatus(STATUS_DISABLED);
        resource.setUpdatedAt(LocalDateTime.now());
        bookingResourceMapper.updateById(resource);
        evictResourceCache(resourceId);
    }

    @Override
    public ResourceVO getDetail(Long resourceId) {
        String key = detailKey(resourceId);
        return cacheService.get(key)
                .filter(ResourceVO.class::isInstance)
                .map(ResourceVO.class::cast)
                .orElseGet(() -> {
                    ResourceVO resource = toVO(getExistingResource(resourceId));
                    cacheService.set(key, resource, CACHE_TTL);
                    return resource;
                });
    }

    @Override
    public List<ResourceVO> list(String type, String keyword) {
        String key = listKey(type, keyword);
        OptionalResourceList cached = cacheService.get(key)
                .filter(OptionalResourceList.class::isInstance)
                .map(OptionalResourceList.class::cast)
                .orElse(null);
        if (cached != null) {
            return cached.resources();
        }

        LambdaQueryWrapper<BookingResource> wrapper = new LambdaQueryWrapper<BookingResource>()
                .eq(BookingResource::getStatus, STATUS_ENABLED)
                .orderByDesc(BookingResource::getCreatedAt);

        if (type != null && !type.isBlank()) {
            wrapper.eq(BookingResource::getType, type);
        }
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(BookingResource::getName, keyword);
        }

        List<ResourceVO> resources = bookingResourceMapper.selectList(wrapper).stream()
                .map(this::toVO)
                .toList();
        cacheService.set(key, new OptionalResourceList(resources), CACHE_TTL);
        return resources;
    }

    private BookingResource getExistingResource(Long resourceId) {
        BookingResource resource = bookingResourceMapper.selectById(resourceId);
        if (resource == null) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }
        return resource;
    }

    private ResourceVO toVO(BookingResource resource) {
        return ResourceVO.builder()
                .id(resource.getId())
                .name(resource.getName())
                .type(resource.getType())
                .description(resource.getDescription())
                .location(resource.getLocation())
                .status(resource.getStatus())
                .createdBy(resource.getCreatedBy())
                .createdAt(resource.getCreatedAt())
                .updatedAt(resource.getUpdatedAt())
                .build();
    }

    private void evictResourceCache(Long resourceId) {
        cacheService.delete(detailKey(resourceId));
        evictResourceListCache();
    }

    private void evictResourceListCache() {
        cacheService.deleteByPattern("queueflow:resource:list:*");
    }

    private String detailKey(Long resourceId) {
        return "queueflow:resource:detail:" + resourceId;
    }

    private String listKey(String type, String keyword) {
        return "queueflow:resource:list:type=" + normalize(type) + ":keyword=" + normalize(keyword);
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? "all" : value.trim();
    }

    private record OptionalResourceList(List<ResourceVO> resources) {
    }
}

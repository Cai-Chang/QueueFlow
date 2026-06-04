package com.QueueFlow.queueflow.auth.vo;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class LoginResponse {

    private String token;

    private Long userId;

    private String username;

    private String tokenType;

    private List<String> roles;
}

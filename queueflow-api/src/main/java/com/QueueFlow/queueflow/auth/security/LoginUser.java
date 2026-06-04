package com.QueueFlow.queueflow.auth.security;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class LoginUser {

    private Long userId;

    private String username;

    private List<String> roles;
}

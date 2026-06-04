# QueueFlow 系统架构设计

## 1. 总体架构

第一版建议使用 Spring Boot 单体架构，但内部按业务模块清晰分层。这样开发成本较低，又能在面试时讲清楚后续如何演进成微服务。

```text
客户端 / 接口调试工具
        |
        v
Spring Boot 应用
        |
        |-- auth       认证授权
        |-- user       用户模块
        |-- resource   预约资源模块
        |-- schedule   时间段模块
        |-- booking    预约模块
        |-- waitlist   候补队列模块
        |-- notify     通知模块
        |-- admin      管理接口
        |-- common     通用能力
        |
        |-- MySQL      持久化
        |-- Redis      缓存、锁、限流
        |-- RabbitMQ   异步消息
```

## 2. 推荐包结构

```text
com.yourname.queueflow
├── QueueFlowApplication
├── common
│   ├── config
│   ├── exception
│   ├── response
│   ├── enums
│   └── utils
├── auth
│   ├── controller
│   ├── service
│   ├── dto
│   └── security
├── user
│   ├── controller
│   ├── service
│   ├── mapper
│   ├── entity
│   ├── dto
│   └── vo
├── resource
├── schedule
├── booking
├── waitlist
├── notify
└── admin
```

## 3. 分层职责

### Controller

- 接收 HTTP 请求
- 参数校验
- 调用 Service
- 返回统一响应

### Service

- 编排业务流程
- 处理事务
- 调用 Mapper、Redis、MQ 等组件
- 不直接暴露数据库实体给前端

### Mapper

- 负责数据库访问
- 尽量保持简单
- 复杂查询需要单独命名清楚

### Entity

- 对应数据库表结构
- 不承载复杂业务逻辑

### DTO

- 接收请求参数
- 例如登录请求、创建预约请求

### VO

- 返回给前端的数据结构
- 例如时间段列表、预约详情

## 4. 核心流程

### 用户预约流程

```text
用户提交预约
  |
  v
校验登录状态
  |
  v
校验时间段是否存在、是否开放
  |
  v
校验用户是否重复预约
  |
  v
尝试扣减名额
  |
  |-- 成功：创建预约单，发送预约成功消息
  |
  |-- 失败：提示已满，可加入候补
```

### 用户取消预约流程

```text
用户取消预约
  |
  v
校验预约单属于当前用户
  |
  v
修改预约状态为已取消
  |
  v
释放时间段名额
  |
  v
发送候补补位消息
```

### 候补补位流程

```text
收到补位消息
  |
  v
查询该时间段候补队列第一名
  |
  v
尝试创建预约
  |
  |-- 成功：候补记录变为已补位，发送通知
  |
  |-- 失败：保留候补记录或继续尝试下一位
```

## 5. 并发控制方案

建议你至少实现一种方案，并在文档里说明取舍。

### 方案 A：MySQL 乐观锁

在时间段表中增加 `version` 字段，更新剩余名额时带上版本号。

优点：

- 不依赖 Redis 锁
- 数据一致性强
- 适合学习数据库并发控制

缺点：

- 高并发下失败重试较多

### 方案 B：Redis 分布式锁

预约时对 `schedule:{id}` 加锁，同一时间段串行处理。

优点：

- 实现思路直观
- 可以保护复杂业务流程

缺点：

- 需要考虑锁过期、误删锁、服务宕机等问题
- 最好使用 Redisson

### 推荐做法

第一版使用 MySQL 乐观锁。进阶版加入 Redis 分布式锁，并在面试时讲两种方案的差异。

## 6. 缓存设计

适合缓存的数据：

- 某天某资源的时间段列表
- 热门资源信息
- 用户登录 Token 信息
- 限流计数

不建议直接只依赖 Redis 维护最终库存。最终库存以 MySQL 为准，Redis 主要提升查询性能。

缓存 Key 示例：

```text
queueflow:schedule:list:{resourceId}:{date}
queueflow:resource:detail:{resourceId}
queueflow:rate-limit:{userId}:{api}
queueflow:lock:schedule:{scheduleId}
```

## 7. MQ 设计

RabbitMQ 主要用于异步处理：

- 预约成功通知
- 取消预约通知
- 候补补位任务
- 操作日志记录

消息类型示例：

```text
BOOKING_CREATED
BOOKING_CANCELLED
WAITLIST_PROMOTE
NOTIFY_SEND
```

第一版通知可以只写入通知表，不需要真实发短信。

## 8. 后续微服务演进

当项目需要扩大时，可以拆成：

- user-service
- resource-service
- booking-service
- notification-service
- admin-service

但简历项目第一版不建议直接微服务。你可以在面试时说：当前选择单体是为了降低复杂度，模块边界已经按后续服务拆分设计。

# QueueFlow 智能预约排队调度平台

QueueFlow 是一个面向 Java 后端开发的 Spring Boot 实战项目，业务场景类似医院挂号、政务窗口、场馆预约、课程预约等。

项目核心目标是展示完整后端能力：登录认证、角色权限、资源管理、时间段管理、并发预约、候补排队、自动补位、异步消息、通知、Redis 缓存、限流、操作日志和 Docker 本地环境。

## 技术栈

```text
Java 17
Spring Boot 3.5
Spring Security + JWT
MyBatis-Plus
MySQL 8
Redis
RabbitMQ
Knife4j / OpenAPI
Docker Compose
JUnit 5
```

## 已实现功能

```text
统一响应格式
全局异常处理
用户注册与登录
JWT 认证
USER / ADMIN 角色权限
管理员账号初始化
预约资源管理
资源时间段管理
预约创建与取消
MySQL 乐观锁防超卖
候补排队
RabbitMQ 异步候补补位
站内通知记录
Redis 查询缓存
Redis 接口限流
操作日志
Knife4j 接口文档
Docker Compose 依赖环境
```

## 项目结构

```text
QueueFlow
├── docker-compose.yml
├── docs
│   ├── 01-requirements
│   ├── 02-architecture
│   ├── 03-database
│   ├── 04-api
│   ├── 05-development
│   ├── 06-testing
│   ├── 07-deployment
│   └── 08-interview
└── queueflow-api
    ├── pom.xml
    └── src/main/java/com/QueueFlow/queueflow
        ├── auth
        ├── booking
        ├── common
        ├── notification
        ├── operation
        ├── resource
        ├── schedule
        ├── user
        └── waitlist
```

## 本地启动

### 1. 启动依赖服务

推荐使用 Docker Compose：

```powershell
docker compose up -d
```

会启动：

```text
MySQL: localhost:3306
Redis: localhost:6379
RabbitMQ: localhost:5672
RabbitMQ 管理台: http://localhost:15672
```

RabbitMQ 默认账号：

```text
guest / guest
```

如果你已经在本机安装了 MySQL，并且占用了 `3306` 端口，可以只启动 Redis 和 RabbitMQ，或者修改 `docker-compose.yml` 里的 MySQL 端口。

### 2. 启动后端

```powershell
cd queueflow-api
mvn spring-boot:run
```

默认端口：

```text
http://localhost:8080
```

健康检查：

```text
GET http://localhost:8080/api/health
```

### 3. 接口文档

http://localhost:8080/v3/api-docs

Knife4j：

```text
http://localhost:8080/doc.html
```

Swagger UI：

```text
http://localhost:8080/swagger-ui.html
```

## 默认管理员账号

应用启动时会自动初始化管理员账号：

```text
username: admin
password: Admin123456
```

配置位置：

```text
queueflow-api/src/main/resources/application.yml
```

## 常用测试命令

运行测试：

```powershell
cd queueflow-api
mvn -q test
```

管理员登录：

```powershell
$adminLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"admin","password":"Admin123456"}'
$adminToken = $adminLogin.data.token
```

普通用户注册：

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/register" -ContentType "application/json" -Body '{"username":"test010","password":"123456","phone":"13800000010","email":"test010@example.com"}'
```

普通用户登录：

```powershell
$userLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userToken = $userLogin.data.token
```

## 核心演示流程

```text
1. 管理员登录
2. 管理员创建预约资源
3. 管理员创建容量为 1 的时间段
4. 用户 A 预约成功
5. 用户 B 加入候补
6. 用户 A 取消预约
7. RabbitMQ 消费者异步补位
8. 用户 B 自动获得预约
9. 用户 B 收到 WAITLIST_PROMOTED 通知
10. 查看 operation_log 操作日志
```

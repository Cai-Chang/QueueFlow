# QueueFlow 部署指南

## 1. 部署目标

最终项目需要做到：

- 本地开发可以直接启动。
- 依赖服务可以用 Docker Compose 启动。
- README 中有清晰启动步骤。
- 面试演示时不需要临时配置一堆环境。

## 2. 本地开发环境

开发阶段推荐：

- MySQL 本地或 Docker
- Redis 本地或 Docker
- RabbitMQ Docker
- Spring Boot 在 IDEA 中启动

## 3. Docker Compose 依赖服务

建议编排：

```text
mysql
redis
rabbitmq
```

可选编排：

```text
queueflow-api
prometheus
grafana
```

第一版可以只编排 MySQL、Redis、RabbitMQ，后端应用在 IDEA 中启动。

## 4. 配置环境变量

建议不要把数据库密码写死在代码里。

可以使用：

```text
MYSQL_HOST
MYSQL_PORT
MYSQL_DATABASE
MYSQL_USERNAME
MYSQL_PASSWORD
REDIS_HOST
REDIS_PORT
RABBITMQ_HOST
RABBITMQ_PORT
JWT_SECRET
```

## 5. 启动流程

最终 README 中建议写成：

```text
1. 启动依赖服务
2. 创建数据库
3. 执行建表 SQL
4. 启动 Spring Boot 应用
5. 打开 Knife4j 接口文档
6. 使用测试账号登录
7. 调用预约接口演示主流程
```

## 6. 演示账号建议

```text
普通用户：
username: user001
password: 123456

管理员：
username: admin
password: 123456
```

注意：真实项目不要使用弱密码。这里只是为了本地演示方便。

## 7. 面试演示流程

建议你演示这条链路：

1. 管理员登录。
2. 创建预约资源。
3. 创建容量为 1 的时间段。
4. 用户 A 登录并预约成功。
5. 用户 B 登录，发现满员，加入候补。
6. 用户 A 取消预约。
7. 系统通过 MQ 自动让用户 B 补位成功。
8. 查看通知表或通知接口。

这条流程短，但能展示你的核心技术点。

## 8. 部署检查清单

- 应用启动无报错。
- 数据库连接正常。
- Redis 连接正常。
- RabbitMQ 连接正常。
- 接口文档可访问。
- 测试账号可登录。
- 预约主流程可演示。
- README 启动步骤可复现。

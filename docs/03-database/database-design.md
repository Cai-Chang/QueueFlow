# QueueFlow 数据库设计

## 1. 设计原则

- 表名使用小写下划线。
- 每张业务表保留 `id`、`created_at`、`updated_at`。
- 涉及状态的字段使用明确枚举值。
- 核心查询字段建立索引。
- 不物理删除重要业务数据，使用状态字段或 `deleted` 字段。

## 2. 核心表清单

```text
user_account        用户表
user_role           用户角色表
booking_resource    预约资源表
resource_schedule   资源时间段表
booking_order       预约单表
waitlist_record     候补记录表
notification        通知表
operation_log       操作日志表
```

## 3. 用户表 user_account

用途：保存普通用户和管理员账号。

建议字段：

```text
id                  bigint 主键
username            varchar(50) 用户名
password_hash       varchar(255) 密码哈希
phone               varchar(20) 手机号
email               varchar(100) 邮箱
status              tinyint 状态：1 正常，0 禁用
created_at          datetime 创建时间
updated_at          datetime 更新时间
```

建议索引：

```text
uk_username         username 唯一索引
uk_phone            phone 唯一索引
```

## 4. 用户角色表 user_role

用途：区分普通用户和管理员。

建议字段：

```text
id                  bigint 主键
user_id             bigint 用户 ID
role_code           varchar(30) 角色编码：USER / ADMIN
created_at          datetime 创建时间
```

建议索引：

```text
idx_user_id         user_id
uk_user_role        user_id + role_code 唯一索引
```

## 5. 预约资源表 booking_resource

用途：保存可以被预约的对象。

建议字段：

```text
id                  bigint 主键
name                varchar(100) 资源名称
type                varchar(30) 资源类型：DOCTOR / WINDOW / ROOM / COURSE
description         varchar(500) 描述
location            varchar(200) 地点
status              tinyint 状态：1 启用，0 禁用
created_by          bigint 创建人
created_at          datetime 创建时间
updated_at          datetime 更新时间
```

建议索引：

```text
idx_type_status     type + status
idx_created_by      created_by
```

## 6. 资源时间段表 resource_schedule

用途：保存某个资源某天某个时间段的容量和剩余名额。

建议字段：

```text
id                  bigint 主键
resource_id         bigint 资源 ID
schedule_date       date 日期
start_time          time 开始时间
end_time            time 结束时间
capacity            int 总容量
available_count     int 剩余名额
status              tinyint 状态：1 开放，0 关闭
version             int 乐观锁版本号
created_at          datetime 创建时间
updated_at          datetime 更新时间
```

建议索引：

```text
idx_resource_date   resource_id + schedule_date
uk_schedule_slot    resource_id + schedule_date + start_time + end_time 唯一索引
```

关键约束：

- `available_count` 不能小于 0。
- `capacity` 不能小于 1。
- 同一资源同一天同一时间段不能重复创建。

## 7. 预约单表 booking_order

用途：保存用户预约记录。

建议字段：

```text
id                  bigint 主键
booking_no          varchar(50) 预约编号
user_id             bigint 用户 ID
resource_id         bigint 资源 ID
schedule_id         bigint 时间段 ID
status              varchar(30) 状态：BOOKED / CANCELLED / COMPLETED
cancel_reason       varchar(255) 取消原因
booked_at           datetime 预约时间
cancelled_at        datetime 取消时间
created_at          datetime 创建时间
updated_at          datetime 更新时间
```

建议索引：

```text
uk_booking_no       booking_no 唯一索引
idx_user_status     user_id + status
idx_schedule_status schedule_id + status
uk_user_schedule    user_id + schedule_id 唯一索引
```

说明：

`uk_user_schedule` 用来防止同一个用户重复预约同一个时间段。

## 8. 候补记录表 waitlist_record

用途：保存用户在满员时间段的候补排队记录。

建议字段：

```text
id                  bigint 主键
user_id             bigint 用户 ID
resource_id         bigint 资源 ID
schedule_id         bigint 时间段 ID
queue_no            int 排队序号
status              varchar(30) 状态：WAITING / PROMOTED / CANCELLED / EXPIRED
created_at          datetime 创建时间
updated_at          datetime 更新时间
```

建议索引：

```text
idx_schedule_status_queue schedule_id + status + queue_no
uk_user_schedule_waiting  user_id + schedule_id + status
```

说明：

候补补位时按 `queue_no` 从小到大选择第一位。

## 9. 通知表 notification

用途：保存系统通知，不接真实短信也能演示异步通知。

建议字段：

```text
id                  bigint 主键
user_id             bigint 用户 ID
type                varchar(30) 通知类型
title               varchar(100) 标题
content             varchar(1000) 内容
status              varchar(30) 状态：PENDING / SENT / FAILED
created_at          datetime 创建时间
sent_at             datetime 发送时间
```

建议索引：

```text
idx_user_created    user_id + created_at
idx_status          status
```

## 10. 操作日志表 operation_log

用途：记录管理员操作和关键用户操作。

建议字段：

```text
id                  bigint 主键
user_id             bigint 操作用户
operation_type      varchar(50) 操作类型
target_type         varchar(50) 操作对象类型
target_id           bigint 操作对象 ID
request_ip          varchar(50) 请求 IP
detail              varchar(1000) 操作详情
created_at          datetime 创建时间
```

## 11. 建表顺序建议

1. user_account
2. user_role
3. booking_resource
4. resource_schedule
5. booking_order
6. waitlist_record
7. notification
8. operation_log

## 12. 数据库设计面试讲法

你可以这样讲：

“我把预约资源和时间段拆成两张表，是因为一个资源会在不同日期、不同时间段产生不同容量。预约单只记录用户和时间段的绑定关系。为了防止重复预约，我在 user_id 和 schedule_id 上建立唯一索引；为了防止超卖，我在 resource_schedule 表维护 available_count，并配合乐观锁 version 字段做并发控制。”

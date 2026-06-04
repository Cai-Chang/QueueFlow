# QueueFlow 接口设计

## 1. 统一响应格式

建议所有接口统一返回：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

错误示例：

```json
{
  "code": 40001,
  "message": "时间段已约满",
  "data": null
}
```

## 2. 错误码建议

```text
0       成功
40000   参数错误
40001   资源不存在
40002   时间段不存在
40003   时间段已关闭
40004   时间段已约满
40005   用户已重复预约
40006   预约单不存在
40007   无权限操作
40100   未登录或 Token 失效
40300   权限不足
50000   系统异常
```

## 3. 认证接口

### 用户注册

```text
POST /api/auth/register
```

请求字段：

```text
username
password
phone
email
```

### 用户登录

```text
POST /api/auth/login
```

请求字段：

```text
username
password
```

返回字段：

```text
token
userId
username
roles
```

## 4. 用户接口

### 查询当前用户信息

```text
GET /api/users/me
```

### 查询我的预约记录

```text
GET /api/users/me/bookings
```

查询参数：

```text
status
page
size
```

## 5. 预约资源接口

### 查询资源列表

```text
GET /api/resources
```

查询参数：

```text
type
keyword
page
size
```

### 查询资源详情

```text
GET /api/resources/{resourceId}
```

### 管理员创建资源

```text
POST /api/admin/resources
```

请求字段：

```text
name
type
description
location
```

### 管理员修改资源

```text
PUT /api/admin/resources/{resourceId}
```

### 管理员禁用资源

```text
PATCH /api/admin/resources/{resourceId}/disable
```

## 6. 时间段接口

### 查询某资源某天时间段

```text
GET /api/resources/{resourceId}/schedules
```

查询参数：

```text
date
```

返回字段：

```text
scheduleId
date
startTime
endTime
capacity
availableCount
status
```

### 管理员创建时间段

```text
POST /api/admin/schedules
```

请求字段：

```text
resourceId
date
startTime
endTime
capacity
```

### 管理员关闭时间段

```text
PATCH /api/admin/schedules/{scheduleId}/close
```

## 7. 预约接口

### 创建预约

```text
POST /api/bookings
```

请求字段：

```text
scheduleId
```

成功返回：

```text
bookingId
bookingNo
status
```

失败情况：

- 时间段不存在
- 时间段关闭
- 用户重复预约
- 时间段已满

### 取消预约

```text
POST /api/bookings/{bookingId}/cancel
```

请求字段：

```text
cancelReason
```

### 查询预约详情

```text
GET /api/bookings/{bookingId}
```

## 8. 候补接口

### 加入候补队列

```text
POST /api/waitlists
```

请求字段：

```text
scheduleId
```

返回字段：

```text
waitlistId
queueNo
status
```

### 取消候补

```text
POST /api/waitlists/{waitlistId}/cancel
```

### 查询我的候补记录

```text
GET /api/users/me/waitlists
```

## 9. 通知接口

### 查询我的通知

```text
GET /api/users/me/notifications
```

查询参数：

```text
page
size
```

## 10. 管理统计接口

### 查询预约统计

```text
GET /api/admin/statistics/bookings
```

查询参数：

```text
startDate
endDate
resourceId
```

返回字段：

```text
totalBookings
cancelledBookings
completedBookings
waitlistCount
```

## 11. 接口实现顺序建议

1. 注册、登录
2. 创建资源、查询资源
3. 创建时间段、查询时间段
4. 创建预约
5. 取消预约
6. 查询我的预约
7. 加入候补
8. 候补补位
9. 通知查询
10. 管理统计

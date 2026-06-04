# QueueFlow Current Development Guide

This document records the actual implementation steps from project creation to the current JWT authentication stage.

## 1. Project Creation

The backend project was created as a Spring Boot Maven project under:

```text
QueueFlow/queueflow-api
```

The current backend uses:

```text
Java 17
Spring Boot 3.5.14
Maven
MySQL
MyBatis-Plus
Spring Security
JWT
Knife4j
Redis and RabbitMQ dependencies reserved for later stages
```

The main application class is:

```text
queueflow-api/src/main/java/com/QueueFlow/queueflow/QueueflowApplication.java
```

Mapper scanning was enabled with:

```java
@MapperScan("com.QueueFlow.queueflow.**.mapper")
```

This allows mapper interfaces under modules such as `user/mapper`, `booking/mapper`, and `resource/mapper` to be registered automatically.

## 2. Basic Package Structure

The project was organized into business modules:

```text
auth
user
resource
schedule
booking
waitlist
notify
admin
common
```

The current implemented modules are:

```text
common
auth
user
```

## 3. Dependencies And Configuration

The main dependencies were added in `pom.xml`:

```text
spring-boot-starter-web
spring-boot-starter-validation
spring-boot-starter-security
spring-boot-starter-data-redis
spring-boot-starter-amqp
mybatis-plus-spring-boot3-starter
mysql-connector-j
knife4j-openapi3-jakarta-spring-boot-starter
jjwt-api
jjwt-impl
jjwt-jackson
lombok
```

The project configuration was moved from `application.properties` to:

```text
queueflow-api/src/main/resources/application.yml
```

Important configuration includes:

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/queueflow
    username: root
    password: root

queueflow:
  jwt:
    secret: queueflow-development-secret-key-change-before-production
    expire-minutes: 120
```

If MySQL username or password is different on another machine, update `application.yml`.

## 4. Common Response And Exception Handling

The unified response object is:

```text
common/result/Result.java
```

The response format is:

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

The error code enum is:

```text
common/result/ErrorCode.java
```

The custom business exception is:

```text
common/exception/BusinessException.java
```

The global exception handler is:

```text
common/exception/GlobalExceptionHandler.java
```

It currently handles:

```text
BusinessException
MethodArgumentNotValidException
BindException
MissingServletRequestParameterException
HttpMessageNotReadableException
HttpRequestMethodNotSupportedException
Exception
```

This prevents controllers from returning inconsistent error formats.

## 5. Health And Test Interfaces

The health check interface is:

```text
GET /api/health
```

The temporary test interfaces are:

```text
GET  /test/success
GET  /test/business-error
POST /test/validate
GET  /test/db/user-count
```

`/test/db/user-count` verifies that:

```text
Spring Boot can connect to MySQL
MyBatis-Plus can execute SQL
UserAccountMapper can query user_account
```

These test interfaces are development helpers and can be removed before production packaging.

## 6. Database Tables Used So Far

The current authentication module depends on:

```text
user_account
user_role
```

Expected fields for `user_account`:

```text
id bigint
username varchar(50)
password_hash varchar(255)
phone varchar(20)
email varchar(100)
status tinyint
created_at datetime
updated_at datetime
```

Expected fields for `user_role`:

```text
id bigint
user_id bigint
role_code varchar(30)
created_at datetime
```

Important note:

`password_hash` should be at least `varchar(255)` because BCrypt hashes are usually longer than 50 characters.

## 7. User Entity And Mapper Layer

The current entity classes are:

```text
user/entity/UserAccount.java
user/entity/UserRole.java
```

The mapper interfaces are:

```text
user/mapper/UserAccountMapper.java
user/mapper/UserRoleMapper.java
```

They extend MyBatis-Plus `BaseMapper`, which provides common CRUD methods:

```text
insert
selectById
selectOne
selectList
selectCount
updateById
deleteById
```

The entity classes use:

```java
@TableName
@TableId(type = IdType.ASSIGN_ID)
```

`IdType.ASSIGN_ID` lets MyBatis-Plus generate long IDs using a Snowflake-style strategy.

## 8. Register And Login

The authentication DTOs are:

```text
auth/dto/RegisterRequest.java
auth/dto/LoginRequest.java
```

The login response object is:

```text
auth/vo/LoginResponse.java
```

The controller is:

```text
auth/controller/AuthController.java
```

It exposes:

```text
POST /api/auth/register
POST /api/auth/login
```

The service interface and implementation are:

```text
auth/service/AuthService.java
auth/service/impl/AuthServiceImpl.java
```

Registration flow:

```text
validate request
check username exists
check phone exists
encrypt password with BCrypt
insert user_account
insert default USER role into user_role
commit transaction
```

Login flow:

```text
query user by username
check user status
match raw password with BCrypt password hash
query roles
generate JWT
return token and user info
```

The register method uses `@Transactional` because it writes both `user_account` and `user_role`.

## 9. JWT Authentication

JWT generation and parsing are implemented in:

```text
auth/util/JwtUtil.java
```

The current JWT contains:

```text
subject: userId
username
roles
issuedAt
expiration
```

The login user object is:

```text
auth/security/LoginUser.java
```

It contains:

```text
userId
username
roles
```

The JWT filter is:

```text
auth/security/JwtAuthenticationFilter.java
```

Filter flow:

```text
read Authorization header
check Bearer prefix
parse token
build UsernamePasswordAuthenticationToken
put authentication into SecurityContext
continue filter chain
```

The security configuration is:

```text
common/config/SecurityConfig.java
```

It currently:

```text
disables CSRF
uses stateless session policy
allows register and login without token
allows health, test, Swagger and Knife4j paths
requires authentication for other paths
adds JwtAuthenticationFilter before UsernamePasswordAuthenticationFilter
provides BCryptPasswordEncoder bean
```

## 10. Current User Interface

The current user controller is:

```text
user/controller/UserController.java
```

It exposes:

```text
GET /api/users/me
```

Request header:

```text
Authorization: Bearer <token>
```

Expected response:

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "userId": 1,
    "username": "test001",
    "roles": ["USER"]
  }
}
```

## 11. Manual Test Flow

Start the application:

```powershell
mvn spring-boot:run
```

Register:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/register" -ContentType "application/json" -Body '{"username":"test010","password":"123456","phone":"13800000010","email":"test010@example.com"}'
```

Login:

```powershell
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$token = $login.data.token
```

Get current user:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me" -Headers @{ Authorization = "Bearer $token" }
```

## 12. Current Status

Completed:

```text
Spring Boot project setup
basic package structure
dependencies and application.yml
common response
global exception handling
user_account and user_role entity/mapper
database connection test
register
login
JWT generation
JWT request authentication
current user endpoint
role-based method authorization
admin account initialization
booking resource CRUD foundation
resource schedule CRUD foundation
booking order creation and cancellation
waitlist basic queue management
```

Next recommended stage:

```text
notification entity
notification mapper
notification query API
booking success notification
cancel success notification
```

## 13. Role Authorization And Admin Initialization

Role-based authorization has been added after JWT authentication.

The security configuration is still located at:

```text
common/config/SecurityConfig.java
```

The project now enables method-level security:

```java
@EnableMethodSecurity
```

This allows controller or service methods to use annotations such as:

```java
@PreAuthorize("hasRole('ADMIN')")
```

The JWT filter converts roles from the token into Spring Security authorities:

```text
USER  -> ROLE_USER
ADMIN -> ROLE_ADMIN
```

This is why `hasRole('ADMIN')` works even though the database stores `ADMIN`.

### Admin Account Initialization

The admin initializer is:

```text
auth/runner/AdminAccountInitializer.java
```

It runs when Spring Boot starts.

Its job:

```text
read admin config from application.yml
check whether admin username already exists
create admin account if missing
assign ADMIN role if missing
```

The default admin configuration is:

```yaml
queueflow:
  admin:
    enabled: true
    username: admin
    password: Admin123456
    phone: 13900000000
    email: admin@example.com
```

The initializer is idempotent:

```text
If the admin user already exists, it will not insert a duplicate user.
If the ADMIN role already exists, it will not insert a duplicate role.
```

This makes local development easier because the admin account is always available.

### Admin Permission Test Endpoint

The current permission test endpoint is:

```text
GET /api/users/admin/ping
```

It is protected by:

```java
@PreAuthorize("hasRole('ADMIN')")
```

Only users with the `ADMIN` role can access it.

### Manual Test Flow

Start the application:

```powershell
mvn spring-boot:run
```

Login as admin:

```powershell
$adminLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"admin","password":"Admin123456"}'
$adminToken = $adminLogin.data.token
```

Access admin endpoint:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/admin/ping" -Headers @{ Authorization = "Bearer $adminToken" }
```

Expected response:

```json
{
  "code": 0,
  "message": "success",
  "data": "admin permission works"
}
```

Login as a normal user:

```powershell
$userLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userToken = $userLogin.data.token
```

Try to access admin endpoint:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/admin/ping" -Headers @{ Authorization = "Bearer $userToken" }
```

Expected result:

```text
Access is denied because the user only has USER role.
```

### Why This Stage Matters

This stage prepares the permission foundation for admin-only features.

Later modules will use this pattern:

```text
ordinary users can query resources and create bookings
admins can create, update, disable resources and schedules
```

The next development stage should start the appointment resource module:

```text
booking_order entity
booking_order mapper
booking DTO/VO
booking service
booking controller
create booking API
cancel booking API
optimistic lock stock deduction
```

## 14. Booking Resource Module

The booking resource module has been implemented.

This module represents objects that users can reserve, such as:

```text
doctor
service window
room
course
venue
```

### Database Table

The module maps to:

```text
booking_resource
```

Expected fields:

```text
id bigint
name varchar(100)
type varchar(30)
description varchar(500)
location varchar(200)
status tinyint
created_by bigint
created_at datetime
updated_at datetime
```

### Code Structure

Implemented files:

```text
resource/entity/BookingResource.java
resource/mapper/BookingResourceMapper.java
resource/dto/ResourceCreateRequest.java
resource/dto/ResourceUpdateRequest.java
resource/vo/ResourceVO.java
resource/service/BookingResourceService.java
resource/service/impl/BookingResourceServiceImpl.java
resource/controller/BookingResourceController.java
```

### Entity And Mapper

`BookingResource` uses:

```java
@TableName("booking_resource")
@TableId(type = IdType.ASSIGN_ID)
```

The mapper extends:

```java
BaseMapper<BookingResource>
```

This provides basic CRUD ability without writing XML SQL for simple operations.

### Service Logic

The service currently supports:

```text
create resource
update resource
disable resource
query resource detail
query enabled resource list
```

Resource status:

```text
1 enabled
0 disabled
```

The public list API only returns enabled resources.

### API Design

Admin APIs:

```text
POST  /api/admin/resources
PUT   /api/admin/resources/{resourceId}
PATCH /api/admin/resources/{resourceId}/disable
```

These APIs require:

```java
@PreAuthorize("hasRole('ADMIN')")
```

Public authenticated APIs:

```text
GET /api/resources
GET /api/resources/{resourceId}
```

These APIs require a valid JWT because the current security configuration protects all non-whitelisted paths.

### Manual Test Flow

Login as admin:

```powershell
$adminLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"admin","password":"Admin123456"}'
$adminToken = $adminLogin.data.token
```

Create resource:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/admin/resources" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body '{"name":"General Clinic Room 1","type":"ROOM","description":"General outpatient room","location":"Building A 2F"}'
```

Query resource list:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/resources?type=ROOM" -Headers @{ Authorization = "Bearer $adminToken" }
```

Update resource:

```powershell
Invoke-RestMethod -Method Put -Uri "http://localhost:8080/api/admin/resources/RESOURCE_ID" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body '{"name":"General Clinic Room 2","type":"ROOM","description":"Updated room","location":"Building A 3F"}'
```

Disable resource:

```powershell
Invoke-RestMethod -Method Patch -Uri "http://localhost:8080/api/admin/resources/RESOURCE_ID/disable" -Headers @{ Authorization = "Bearer $adminToken" }
```

Replace `RESOURCE_ID` with the ID returned by the create API.

### Why This Module Comes Before Booking

Users cannot create bookings until there are resources and schedules.

The correct development order is:

```text
resource
schedule
booking
waitlist
notification
```

The resource module is therefore the first business module after authentication.

## 15. Resource Schedule Module

The resource schedule module has been implemented.

This module represents the reservable time slots of a booking resource.

Example:

```text
Resource: General Clinic Room 1
Date: 2026-06-01
Time: 09:00:00 - 10:00:00
Capacity: 20
Available count: 20
```

### Database Table

The module maps to:

```text
resource_schedule
```

Expected fields:

```text
id bigint
resource_id bigint
schedule_date date
start_time time
end_time time
capacity int
available_count int
status tinyint
version int
created_at datetime
updated_at datetime
```

### Code Structure

Implemented files:

```text
schedule/entity/ResourceSchedule.java
schedule/mapper/ResourceScheduleMapper.java
schedule/dto/ScheduleCreateRequest.java
schedule/vo/ScheduleVO.java
schedule/service/ResourceScheduleService.java
schedule/service/impl/ResourceScheduleServiceImpl.java
schedule/controller/ResourceScheduleController.java
```

### Entity And Mapper

`ResourceSchedule` uses Java time types:

```text
LocalDate      -> date
LocalTime      -> time
LocalDateTime  -> datetime
```

The mapper extends:

```java
BaseMapper<ResourceSchedule>
```

### Service Logic

The service currently supports:

```text
create schedule
close schedule
query schedules by resource and date
```

Create schedule validations:

```text
resource must exist and be enabled
startTime must be before endTime
capacity must be greater than 0
same resource/date/start/end slot cannot be duplicated
```

When a schedule is created:

```text
capacity = request capacity
available_count = request capacity
status = 1
version = 0
```

The `version` field is reserved for optimistic locking in the booking stage.

### API Design

Admin APIs:

```text
POST  /api/admin/schedules
PATCH /api/admin/schedules/{scheduleId}/close
```

These APIs require:

```java
@PreAuthorize("hasRole('ADMIN')")
```

User query API:

```text
GET /api/resources/{resourceId}/schedules?date=yyyy-MM-dd
```

This API returns open schedules ordered by start time.

### Manual Test Flow

Login as admin:

```powershell
$adminLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"admin","password":"Admin123456"}'
$adminToken = $adminLogin.data.token
```

Create a resource first if needed:

```powershell
$resource = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/admin/resources" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body '{"name":"General Clinic Room 1","type":"ROOM","description":"General outpatient room","location":"Building A 2F"}'
$resourceId = $resource.data.id
```

Create schedule:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/admin/schedules" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body ('{"resourceId":' + $resourceId + ',"date":"2026-06-01","startTime":"09:00:00","endTime":"10:00:00","capacity":20}')
```

Query schedules:

```powershell
Invoke-RestMethod -Method Get -Uri ("http://localhost:8080/api/resources/" + $resourceId + "/schedules?date=2026-06-01") -Headers @{ Authorization = "Bearer $adminToken" }
```

Close schedule:

```powershell
Invoke-RestMethod -Method Patch -Uri "http://localhost:8080/api/admin/schedules/SCHEDULE_ID/close" -Headers @{ Authorization = "Bearer $adminToken" }
```

Replace `SCHEDULE_ID` with the ID returned by the create schedule API.

### Why This Module Comes Before Booking

Booking depends on a concrete schedule slot.

The booking flow will need:

```text
schedule id
available count
schedule status
version
```

The next stage should implement `booking_order` and use the schedule table to deduct available count safely.

## 16. Booking Order Module

The booking order module has been implemented.

This module is the core user-facing reservation flow.

It supports:

```text
create booking
cancel booking
query booking detail
query my bookings
deduct schedule available count
restore schedule available count after cancellation
```

### Database Table

The module maps to:

```text
booking_order
```

Expected fields:

```text
id bigint
booking_no varchar(50)
user_id bigint
resource_id bigint
schedule_id bigint
status varchar(30)
cancel_reason varchar(255)
booked_at datetime
cancelled_at datetime
created_at datetime
updated_at datetime
```

Important indexes:

```text
uk_booking_no
uk_user_schedule
idx_user_status
idx_schedule_status
```

`uk_user_schedule` prevents one user from creating multiple records for the same schedule.

### Code Structure

Implemented files:

```text
booking/entity/BookingOrder.java
booking/mapper/BookingOrderMapper.java
booking/dto/BookingCreateRequest.java
booking/dto/BookingCancelRequest.java
booking/vo/BookingOrderVO.java
booking/service/BookingOrderService.java
booking/service/impl/BookingOrderServiceImpl.java
booking/controller/BookingOrderController.java
```

The schedule mapper was also extended:

```text
schedule/mapper/ResourceScheduleMapper.java
```

It now has:

```text
decreaseAvailableCount
increaseAvailableCount
```

### Booking Status

Current statuses:

```text
BOOKED
CANCELLED
```

Later stages can add:

```text
COMPLETED
EXPIRED
```

### Create Booking Flow

Current flow:

```text
get current user from JWT
check schedule exists
check schedule is open
check available_count > 0
check user has not already booked this schedule
deduct schedule available_count using version condition
insert booking_order
return booking info
```

The stock deduction SQL:

```sql
UPDATE resource_schedule
SET available_count = available_count - 1,
    version = version + 1,
    updated_at = NOW()
WHERE id = ?
  AND status = 1
  AND available_count > 0
  AND version = ?
```

This is an optimistic-lock style update.

Why it matters:

```text
available_count > 0 prevents negative stock
version = ? prevents stale updates
updated row count = 0 means another request changed the row first or stock is full
```

The current implementation throws `CAPACITY_FULL` if the update fails.

### Cancel Booking Flow

Current flow:

```text
get current user from JWT
query booking
verify booking belongs to current user
verify booking status is BOOKED
change status to CANCELLED
record cancel reason and cancelled_at
restore schedule available_count
```

Restore stock SQL:

```sql
UPDATE resource_schedule
SET available_count = available_count + 1,
    updated_at = NOW()
WHERE id = ?
  AND available_count < capacity
```

### API Design

User APIs:

```text
POST /api/bookings
POST /api/bookings/{bookingId}/cancel
GET  /api/bookings/{bookingId}
GET  /api/users/me/bookings
```

Create request:

```json
{
  "scheduleId": 1
}
```

Cancel request:

```json
{
  "cancelReason": "change of plan"
}
```

### Manual Test Flow

Login as normal user:

```powershell
$userLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userToken = $userLogin.data.token
```

Create booking:

```powershell
$booking = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/bookings" -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"scheduleId":SCHEDULE_ID}'
$bookingId = $booking.data.id
```

Query my bookings:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/bookings" -Headers @{ Authorization = "Bearer $userToken" }
```

Cancel booking:

```powershell
Invoke-RestMethod -Method Post -Uri ("http://localhost:8080/api/bookings/" + $bookingId + "/cancel") -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"cancelReason":"change of plan"}'
```

Replace `SCHEDULE_ID` with an existing open schedule ID.

### Current Limitation

The current duplicate booking check only checks active `BOOKED` records.

However, the database has a unique index:

```text
user_id + schedule_id
```

This means a user who booked and cancelled a schedule may not be able to book the same schedule again unless the unique index is changed or the business rule is adjusted.

For this project, this is acceptable for now because it strongly prevents duplicate booking. Later, if rebooking after cancellation is needed, change the unique constraint design.

### Next Stage

The next module should be:

```text
waitlist_record
```

It will allow users to join a waitlist when a schedule is full.

## 17. Waitlist Module

The waitlist module has been implemented.

This module allows users to join a queue when a schedule is full.

Current scope:

```text
join waitlist
cancel waitlist
query my waitlist records
```

Automatic promotion after booking cancellation is not implemented yet. It will be handled later with RabbitMQ.

### Database Table

The module maps to:

```text
waitlist_record
```

Expected fields:

```text
id bigint
user_id bigint
resource_id bigint
schedule_id bigint
queue_no int
status varchar(30)
created_at datetime
updated_at datetime
```

Important indexes:

```text
idx_schedule_status_queue(schedule_id, status, queue_no)
uk_user_schedule_waiting(user_id, schedule_id, status)
```

The unique index prevents the same user from creating multiple `WAITING` records for the same schedule.

### Code Structure

Implemented files:

```text
waitlist/entity/WaitlistRecord.java
waitlist/mapper/WaitlistRecordMapper.java
waitlist/dto/WaitlistJoinRequest.java
waitlist/vo/WaitlistRecordVO.java
waitlist/service/WaitlistService.java
waitlist/service/impl/WaitlistServiceImpl.java
waitlist/controller/WaitlistController.java
```

New error codes:

```text
WAITLIST_NOT_FOUND
DUPLICATE_WAITLIST
```

### Waitlist Status

Current statuses:

```text
WAITING
CANCELLED
```

Later stages can add:

```text
PROMOTED
EXPIRED
```

### Join Waitlist Flow

Current flow:

```text
get current user from JWT
query schedule
check schedule exists
check schedule is open
check available_count == 0
check user has no WAITING record for this schedule
calculate queue_no as max(queue_no) + 1
insert waitlist_record
return queue info
```

Users cannot join the waitlist when a schedule still has available slots.

In that case, they should create a booking directly.

### Cancel Waitlist Flow

Current flow:

```text
get current user from JWT
query waitlist record
verify record belongs to current user
verify status is WAITING
change status to CANCELLED
update updated_at
```

### API Design

User APIs:

```text
POST /api/waitlists
POST /api/waitlists/{waitlistId}/cancel
GET  /api/users/me/waitlists
```

Join request:

```json
{
  "scheduleId": 1
}
```

### Manual Test Flow

Login as normal user:

```powershell
$userLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userToken = $userLogin.data.token
```

Join waitlist:

```powershell
$waitlist = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/waitlists" -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"scheduleId":SCHEDULE_ID}'
$waitlistId = $waitlist.data.id
```

Query my waitlists:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/waitlists" -Headers @{ Authorization = "Bearer $userToken" }
```

Cancel waitlist:

```powershell
Invoke-RestMethod -Method Post -Uri ("http://localhost:8080/api/waitlists/" + $waitlistId + "/cancel") -Headers @{ Authorization = "Bearer $userToken" }
```

Replace `SCHEDULE_ID` with a full schedule ID.

### Current Limitation

Queue number generation currently uses:

```text
max(queue_no) + 1
```

This is simple and clear for the first version.

Under high concurrency, two users might calculate the same next queue number at the same time. A later version can improve this with:

```text
database lock
Redis atomic increment
unique index on schedule_id + queue_no
```

## 18. Notification Module

The notification module has been implemented.

This module stores system notifications in the database.

For the first version, notification means:

```text
write one notification record into MySQL
mark it as SENT immediately
let users query their own notifications
```

It does not send real SMS, email, or RabbitMQ messages yet.

This keeps the current booking flow simple and makes the project easier to test.

Later, RabbitMQ can be added between business actions and notification creation.

### Database Table

The module maps to:

```text
notification
```

Expected fields:

```text
id bigint
user_id bigint
type varchar(30)
title varchar(100)
content varchar(1000)
status varchar(30)
created_at datetime
sent_at datetime
```

Current statuses:

```text
SENT
```

Later stages can add:

```text
PENDING
FAILED
```

Current notification types:

```text
BOOKING_CREATED
BOOKING_CANCELLED
WAITLIST_JOINED
```

Later stages can add:

```text
WAITLIST_PROMOTED
SYSTEM_NOTICE
```

### Code Structure

Implemented files:

```text
notification/entity/Notification.java
notification/mapper/NotificationMapper.java
notification/vo/NotificationVO.java
notification/service/NotificationService.java
notification/service/impl/NotificationServiceImpl.java
notification/controller/NotificationController.java
```

### Entity And Mapper

`Notification` uses:

```java
@TableName("notification")
@TableId(type = IdType.ASSIGN_ID)
```

The mapper extends:

```java
BaseMapper<Notification>
```

This is enough for the current insert and list query requirements.

### Service Logic

The service currently provides:

```text
createSentNotification
listMine
```

`createSentNotification` is used by other business services.

It sets:

```text
user_id
type
title
content
status = SENT
created_at = now
sent_at = now
```

This design is intentionally simple.

The goal of this stage is to make important business actions traceable.

### Business Integration

The booking service now creates notifications when:

```text
booking is created
booking is cancelled
```

The waitlist service now creates a notification when:

```text
user joins a waitlist
```

Current integration points:

```text
booking/service/impl/BookingOrderServiceImpl.java
waitlist/service/impl/WaitlistServiceImpl.java
```

Why call notification service from business service:

```text
booking and waitlist are the places that know the business action has really succeeded
notifications should only be created after the main business record is written successfully
current transaction can roll back both business data and notification data if an exception happens
```

### API Design

User API:

```text
GET /api/users/me/notifications
GET /api/users/me/notifications?status=SENT
```

This API requires a valid JWT.

It only returns notifications that belong to the current login user.

### Manual Test Flow

Login as normal user:

```powershell
$userLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userToken = $userLogin.data.token
```

Create a booking:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/bookings" -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"scheduleId":SCHEDULE_ID}'
```

Query notifications:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/notifications" -Headers @{ Authorization = "Bearer $userToken" }
```

Expected result:

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "type": "BOOKING_CREATED",
      "title": "Booking created",
      "status": "SENT"
    }
  ]
}
```

Cancel a booking:

```powershell
Invoke-RestMethod -Method Post -Uri ("http://localhost:8080/api/bookings/" + $bookingId + "/cancel") -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"cancelReason":"change of plan"}'
```

Then query notifications again.

You should see:

```text
BOOKING_CANCELLED
```

Join a waitlist:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/waitlists" -Headers @{ Authorization = "Bearer $userToken" } -ContentType "application/json" -Body '{"scheduleId":SCHEDULE_ID}'
```

Then query notifications again.

You should see:

```text
WAITLIST_JOINED
```

Replace `SCHEDULE_ID` with an actual schedule ID.

For waitlist testing, the schedule must already be full.

### Verification

After implementing this module, the following command passed:

```powershell
mvn -q test
```

This confirms:

```text
new notification classes compile
Spring can scan NotificationController and NotificationService
MyBatis can scan NotificationMapper
the application context can start successfully
```

Important note:

```text
mvn test does not insert a real notification record unless the booking or waitlist API is called.
Make sure the MySQL database has the notification table before manual API testing.
```

### Current Limitation

Notifications are created synchronously inside the same request.

This is acceptable for the first version because it is easy to understand and debug.

For a more production-like design, later stages should change it to:

```text
business service publishes RabbitMQ message
notification consumer receives message
consumer inserts notification record
consumer marks notification as SENT or FAILED
```

## 19. Waitlist Auto Promotion

The waitlist auto promotion module has been implemented.

This module runs when a user cancels a booking.

The current version is synchronous:

```text
cancel booking request
release one schedule slot
try to promote first waiting user
create promoted booking
create notification
return cancel success
```

RabbitMQ is not used yet.

This is deliberate because a synchronous first version is easier to debug and verify.

After the flow works correctly, it can be changed to asynchronous RabbitMQ processing.

### Code Structure

Implemented files:

```text
waitlist/service/WaitlistPromotionService.java
waitlist/service/impl/WaitlistPromotionServiceImpl.java
```

Updated file:

```text
booking/service/impl/BookingOrderServiceImpl.java
```

The booking cancel method now calls:

```java
waitlistPromotionService.promoteFirstWaiting(bookingOrder.getScheduleId());
```

### Promotion Trigger

Promotion is triggered after:

```text
booking status changes from BOOKED to CANCELLED
schedule available_count is increased by 1
```

This order matters.

The released slot must exist before the first waitlist user can be promoted to a booking.

### Promotion Flow

The promotion service does:

```text
query schedule by scheduleId
check schedule exists and is open
query first WAITING waitlist record ordered by queue_no asc
deduct one available_count using optimistic-lock SQL
create booking_order for the waitlist user
change waitlist status from WAITING to PROMOTED
create WAITLIST_PROMOTED notification
```

The first waiting user is selected by:

```text
schedule_id = current schedule
status = WAITING
order by queue_no asc
limit 1
```

### Status Changes

Booking status:

```text
BOOKED
CANCELLED
```

Waitlist status:

```text
WAITING
CANCELLED
PROMOTED
```

Notification type:

```text
WAITLIST_PROMOTED
```

### Why Use A Separate Promotion Service

Promotion was not written directly inside `BookingOrderServiceImpl`.

Instead, it was extracted into:

```text
WaitlistPromotionService
```

Reasons:

```text
booking service should focus on booking creation and cancellation
waitlist promotion belongs to the waitlist module
later RabbitMQ integration can call the same service from a consumer
the business boundary is clearer for interview explanation
```

### Important Transaction Behavior

`promoteFirstWaiting` uses:

```java
@Transactional
```

The booking cancel method also uses:

```java
@Transactional
```

Because both are Spring services, the promotion operation joins the current transaction by default.

If promotion fails with a runtime exception, the cancellation transaction can roll back together.

In the current implementation, normal no-candidate situations return:

```text
false
```

This means:

```text
no waitlist user exists
or schedule is closed
or the released slot was already consumed
```

The cancel request can still succeed.

### Manual Test Flow

Prepare:

```text
one schedule with capacity = 1
user A has created a booking for that schedule
user B has joined the waitlist for that same schedule
```

Login as user A:

```powershell
$userALogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test010","password":"123456"}'
$userAToken = $userALogin.data.token
```

Cancel user A's booking:

```powershell
Invoke-RestMethod -Method Post -Uri ("http://localhost:8080/api/bookings/" + $bookingId + "/cancel") -Headers @{ Authorization = "Bearer $userAToken" } -ContentType "application/json" -Body '{"cancelReason":"change of plan"}'
```

Login as user B:

```powershell
$userBLogin = Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/auth/login" -ContentType "application/json" -Body '{"username":"test011","password":"123456"}'
$userBToken = $userBLogin.data.token
```

Query user B bookings:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/bookings" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
user B now has a BOOKED booking for the schedule
```

Query user B waitlist records:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/waitlists" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
the waitlist record status is PROMOTED
```

Query user B notifications:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/notifications" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
WAITLIST_PROMOTED
```

### Verification

After implementing this module, the following command passed:

```powershell
mvn -q test
```

This confirms:

```text
WaitlistPromotionService compiles
BookingOrderServiceImpl can inject WaitlistPromotionService
Spring application context can start successfully
```

### Current Limitation

The current promotion process is synchronous.

In real high-traffic systems, this can make booking cancellation slower because it performs extra database writes in the same request.

The next production-like improvement is:

```text
cancel booking only releases slot and sends RabbitMQ message
RabbitMQ consumer handles waitlist promotion
consumer creates promoted booking and notification
```

## 20. RabbitMQ Asynchronous Waitlist Promotion

RabbitMQ asynchronous waitlist promotion has been implemented.

This stage changes the booking cancellation flow from:

```text
synchronous promotion inside cancel request
```

to:

```text
cancel booking
release schedule slot
send RabbitMQ message after database transaction commits
consumer receives message
consumer promotes first WAITING user
consumer creates booking and notification
```

This makes the main booking cancellation request shorter and separates the promotion work from the user-facing request.

### Code Structure

Implemented files:

```text
waitlist/mq/WaitlistPromotionMqConfig.java
waitlist/mq/WaitlistPromotionMessage.java
waitlist/mq/WaitlistPromotionProducer.java
waitlist/mq/WaitlistPromotionConsumer.java
```

Updated file:

```text
booking/service/impl/BookingOrderServiceImpl.java
```

The existing promotion service is still used:

```text
waitlist/service/WaitlistPromotionService.java
waitlist/service/impl/WaitlistPromotionServiceImpl.java
```

The difference is that it is now called by the RabbitMQ consumer, not directly by the booking cancel request.

### RabbitMQ Configuration

The MQ configuration defines:

```text
exchange: queueflow.waitlist.exchange
queue: queueflow.waitlist.promotion.queue
routing key: waitlist.promotion
```

The exchange type is:

```text
DirectExchange
```

The queue is durable:

```text
durable = true
```

This means the queue definition can survive RabbitMQ restart.

The project also uses:

```java
Jackson2JsonMessageConverter
```

This allows Java message objects to be sent and received as JSON.

### Message Object

The message object is:

```text
WaitlistPromotionMessage
```

It contains:

```text
scheduleId
cancelledBookingId
eventTime
```

`scheduleId` is the key field used by the consumer to find the waitlist queue.

`cancelledBookingId` is useful for logging and later troubleshooting.

`eventTime` records when the cancellation event was created.

### Producer

The producer is:

```text
WaitlistPromotionProducer
```

The booking cancellation flow now calls:

```java
waitlistPromotionProducer.sendAfterCommit(bookingOrder.getScheduleId(), bookingOrder.getId());
```

The producer uses:

```java
TransactionSynchronizationManager.registerSynchronization(...)
```

and sends the message inside:

```java
afterCommit()
```

This is important.

If a message is sent before the database transaction commits, the consumer may run too early and read stale data.

For example:

```text
booking cancellation has not committed
available_count has not really increased yet
consumer tries to promote waitlist user
promotion fails because it cannot see the released slot
```

Sending after commit avoids this problem.

### Consumer

The consumer is:

```text
WaitlistPromotionConsumer
```

It listens to:

```java
@RabbitListener(queues = WaitlistPromotionMqConfig.QUEUE)
```

When a message arrives, it calls:

```java
waitlistPromotionService.promoteFirstWaiting(message.getScheduleId());
```

The consumer logs:

```text
scheduleId
cancelledBookingId
promoted result
```

This helps you see whether the message actually promoted a user.

### Current Cancel Booking Flow

Current flow:

```text
get current user
query booking
verify ownership
verify status is BOOKED
change booking status to CANCELLED
increase schedule available_count
register RabbitMQ message send after transaction commit
create booking cancelled notification
commit transaction
send waitlist promotion message
consumer promotes first waiting user
```

### Manual RabbitMQ Startup

Before manually testing asynchronous promotion, RabbitMQ must be running.

Current `application.yml` expects:

```yaml
spring:
  rabbitmq:
    host: localhost
    port: 5672
    username: guest
    password: guest
    virtual-host: /
```

If RabbitMQ is not running, the application log will show messages like:

```text
Connection refused
Broker not available
```

The Maven test still passed because the application context can start, but real message sending requires RabbitMQ.

### Manual Test Flow

Start RabbitMQ first.

Then start the backend:

```powershell
mvn spring-boot:run
```

Prepare:

```text
one schedule with capacity = 1
user A has created a booking for that schedule
user B has joined the waitlist for that same schedule
```

Cancel user A's booking:

```powershell
Invoke-RestMethod -Method Post -Uri ("http://localhost:8080/api/bookings/" + $bookingId + "/cancel") -Headers @{ Authorization = "Bearer $userAToken" } -ContentType "application/json" -Body '{"cancelReason":"change of plan"}'
```

Then check backend logs.

Expected log:

```text
Waitlist promotion message handled. scheduleId=..., cancelledBookingId=..., promoted=true
```

Query user B bookings:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/bookings" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
user B has a BOOKED booking
```

Query user B waitlist records:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/waitlists" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
the waitlist status is PROMOTED
```

Query user B notifications:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/users/me/notifications" -Headers @{ Authorization = "Bearer $userBToken" }
```

Expected:

```text
WAITLIST_PROMOTED
```

### Verification

After implementing this stage, the following command passed:

```powershell
mvn -q test
```

Test logs showed RabbitMQ connection refused because RabbitMQ was not running locally:

```text
Attempting to connect to: localhost:5672
Connection refused
```

This does not mean the code failed to compile.

It means RabbitMQ must be started before manual end-to-end testing.

### Current Limitation

This is the first RabbitMQ version.

It does not yet include:

```text
dead-letter queue
retry configuration
message idempotency table
consumer failure alert
manual ack control
```

The current version is still valuable because it demonstrates:

```text
asynchronous decoupling
transaction after-commit message sending
consumer-driven business processing
message-based waitlist promotion
```

### Next Stage

The next module should be:

```text
Redis cache for resource and schedule query
```

Good first cache targets:

```text
GET /api/resources
GET /api/resources/{resourceId}/schedules?date=yyyy-MM-dd
```

This will add another important backend interview topic:

```text
cache read path
cache invalidation after admin update
cache consistency tradeoff
```

## 21. Local Middleware Startup

RabbitMQ and Redis are not started automatically by Spring Boot.

They are independent middleware services, just like MySQL.

Spring Boot only connects to them.

That is why the test log showed:

```text
RabbitMQ localhost:5672 connection refused
```

It means:

```text
the QueueFlow code can compile
Spring Boot can start
but the local RabbitMQ service is not running
```

### Do You Need To Download RabbitMQ

Yes, if you want to test RabbitMQ asynchronous promotion locally, you need one RabbitMQ service.

You have two choices:

```text
install RabbitMQ directly on Windows
use Docker to run RabbitMQ
```

For this project, Docker is easier because Redis, RabbitMQ, and MySQL can be started together.

### Docker Compose File

A dependency startup file has been added:

```text
docker-compose.yml
```

It contains:

```text
MySQL 8.4
Redis 7.4
RabbitMQ 4.1 with management UI
```

Start dependencies:

```powershell
docker compose up -d
```

Stop dependencies:

```powershell
docker compose down
```

Check containers:

```powershell
docker compose ps
```

RabbitMQ management page:

```text
http://localhost:15672
```

Default login:

```text
username: guest
password: guest
```

### Port Notes

The project currently uses:

```text
MySQL: 3306
Redis: 6379
RabbitMQ AMQP: 5672
RabbitMQ Web UI: 15672
```

If you already installed MySQL locally and it is using port `3306`, Docker MySQL may fail to start because the port is occupied.

In that case, you can:

```text
continue using your local MySQL
only start Redis and RabbitMQ
or change the MySQL port in docker-compose.yml
```

### Current application.yml

The backend expects:

```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379

  rabbitmq:
    host: localhost
    port: 5672
    username: guest
    password: guest
```

So Docker Compose matches the current backend configuration.

## 22. Redis Cache Module

Redis cache has been implemented.

The goal is to reduce repeated database queries for common read APIs.

Current cache targets:

```text
GET /api/resources
GET /api/resources/{resourceId}
GET /api/resources/{resourceId}/schedules?date=yyyy-MM-dd
```

### Code Structure

Implemented files:

```text
common/config/RedisConfig.java
common/cache/CacheService.java
```

Updated files:

```text
resource/service/impl/BookingResourceServiceImpl.java
schedule/service/impl/ResourceScheduleServiceImpl.java
```

### Redis Serialization

`RedisConfig` creates:

```text
RedisTemplate<String, Object>
```

Key serializer:

```text
StringRedisSerializer
```

Value serializer:

```text
GenericJackson2JsonRedisSerializer
```

The ObjectMapper also registers:

```text
JavaTimeModule
```

This allows Java time types such as `LocalDate`, `LocalTime`, and `LocalDateTime` to be stored as JSON.

### Cache Keys

Resource detail:

```text
queueflow:resource:detail:{resourceId}
```

Resource list:

```text
queueflow:resource:list:type={type}:keyword={keyword}
```

Schedule list:

```text
queueflow:schedule:list:resource={resourceId}:date={date}
```

### Cache TTL

Resource cache TTL:

```text
10 minutes
```

Schedule cache TTL:

```text
5 minutes
```

Schedules change more frequently than resource basic info, so the schedule TTL is shorter.

### Cache Read Flow

Current read flow:

```text
build cache key
try reading Redis
if hit, return cached value
if miss, query MySQL
write result to Redis
return result
```

### Cache Invalidation

When an admin creates, updates, or disables a resource:

```text
delete resource detail cache
delete resource list cache by pattern
```

When an admin creates or closes a schedule:

```text
delete schedule list cache for that resource and date
```

### Redis Failure Fallback

`CacheService` catches Redis runtime exceptions.

If Redis is not running:

```text
read cache fails
log warning
fallback to MySQL
```

This means local development can continue even when Redis has not been started.

### Manual Test Flow

Start Redis:

```powershell
docker compose up -d redis
```

Start backend:

```powershell
mvn spring-boot:run
```

Request resource list twice:

```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/resources" -Headers @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Method Get -Uri "http://localhost:8080/api/resources" -Headers @{ Authorization = "Bearer $token" }
```

Expected behavior:

```text
first request queries MySQL and writes Redis
second request can return from Redis
```

Then update a resource as admin.

Expected behavior:

```text
resource list cache is deleted
next resource list query reloads data from MySQL
```

### Verification

After implementing Redis cache, the following command passed:

```powershell
mvn -q test
```

## 23. Rate Limit Module

Rate limiting has been implemented.

This improves system stability and prevents frequent repeated requests.

Current rate-limited APIs:

```text
POST /api/auth/login
POST /api/bookings
```

### Code Structure

Implemented files:

```text
common/ratelimit/RateLimit.java
common/ratelimit/LimitKeyType.java
common/ratelimit/RateLimitInterceptor.java
common/web/RequestIpUtil.java
```

Updated files:

```text
common/config/SecurityConfig.java
common/result/ErrorCode.java
auth/controller/AuthController.java
booking/controller/BookingOrderController.java
```

### Annotation Design

The project now supports:

```java
@RateLimit(keyPrefix = "auth:login", limit = 10, windowSeconds = 60, keyType = LimitKeyType.IP)
```

Fields:

```text
keyPrefix: Redis key prefix
limit: allowed request count
windowSeconds: time window
keyType: IP or USER
```

### Current Rules

Login:

```text
key type: IP
limit: 10 requests
window: 60 seconds
```

Booking creation:

```text
key type: USER
limit: 5 requests
window: 60 seconds
```

### Redis Counter Flow

The interceptor uses Redis:

```text
INCR rate limit key
set expire when count is 1
if count exceeds limit, throw TOO_MANY_REQUESTS
```

New error code:

```text
TOO_MANY_REQUESTS(42900, "too many requests")
```

### Redis Failure Fallback

If Redis is not running, rate limiting logs a warning and allows the request.

Reason:

```text
rate limiting is stability protection
it should not block all development work when Redis is unavailable locally
```

In production, Redis should be monitored and kept available.

### Manual Test Flow

Start Redis:

```powershell
docker compose up -d redis
```

Send login request more than 10 times within 60 seconds from the same IP.

Expected response after exceeding the limit:

```json
{
  "code": 42900,
  "message": "too many requests",
  "data": null
}
```

### Verification

After implementing rate limiting, the following command passed:

```powershell
mvn -q test
```

RabbitMQ was still not running during the test, so logs still showed:

```text
RabbitMQ localhost:5672 connection refused
```

This does not affect the Redis cache or rate limit implementation.

### Next Stage

The next backend requirement should be:

```text
operation log
```

Good first operation log targets:

```text
admin creates resource
admin updates resource
admin disables resource
admin creates schedule
admin closes schedule
user creates booking
user cancels booking
```

## 24. Operation Log Module

The operation log module has been implemented.

This module records important admin and user actions into:

```text
operation_log
```

It is useful for:

```text
admin audit
troubleshooting
interview explanation of cross-cutting concerns
```

### Dependency

The following dependency was added to `pom.xml`:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-aop</artifactId>
</dependency>
```

Reason:

```text
operation logging uses AOP annotations
AspectJ classes are provided by spring-boot-starter-aop
```

Before adding this dependency, compilation failed because:

```text
org.aspectj.lang does not exist
```

After adding it, `mvn -q test` passed.

### Code Structure

Implemented files:

```text
operation/entity/OperationLogRecord.java
operation/mapper/OperationLogMapper.java
operation/annotation/OperationLog.java
operation/aspect/OperationLogAspect.java
operation/service/OperationLogService.java
operation/service/impl/OperationLogServiceImpl.java
```

Updated files:

```text
pom.xml
resource/controller/BookingResourceController.java
schedule/controller/ResourceScheduleController.java
booking/controller/BookingOrderController.java
```

### Database Table

The module maps to:

```text
operation_log
```

Expected fields:

```text
id bigint
user_id bigint
operation_type varchar(50)
target_type varchar(50)
target_id bigint
request_ip varchar(50)
detail varchar(1000)
created_at datetime
```

### Annotation Design

Controller methods can now use:

```java
@OperationLog(operationType = "CREATE_RESOURCE", targetType = "BOOKING_RESOURCE")
```

The AOP aspect runs after successful method return.

If the controller returns a failed `Result`, the operation log is not written.

### Current Logged Operations

Admin operations:

```text
CREATE_RESOURCE
UPDATE_RESOURCE
DISABLE_RESOURCE
CREATE_SCHEDULE
CLOSE_SCHEDULE
```

User operations:

```text
CREATE_BOOKING
CANCEL_BOOKING
```

### Logged Fields

Each operation log records:

```text
current user id
operation type
target type
target id when it can be extracted from response data
request IP
request argument detail
created time
```

For create APIs, `targetId` can be extracted from the returned VO object because it has `getId()`.

For some void APIs such as disable or cancel, `targetId` may be null in the first version.

This can be improved later by extracting `@PathVariable` values.

### Failure Handling

Operation log insert failure is caught and logged.

Reason:

```text
business operation should not fail only because audit logging failed
```

For production, failed log writing could be sent to a queue or error monitor.

### Manual Test Flow

Start backend:

```powershell
mvn spring-boot:run
```

Login as admin and create a resource.

Then query MySQL:

```sql
SELECT * FROM operation_log ORDER BY created_at DESC LIMIT 10;
```

Expected:

```text
one CREATE_RESOURCE record
```

Create a booking as a normal user.

Expected:

```text
one CREATE_BOOKING record
```

### Verification

After implementing operation log, the following command passed:

```powershell
mvn -q test
```

RabbitMQ was still not running during the test, so logs still showed:

```text
RabbitMQ localhost:5672 connection refused
```

This is expected until RabbitMQ is started with Docker or a local installation.

### Next Stage

The next backend requirement should be:

```text
API documentation polish and project packaging
```

Recommended work:

```text
add Swagger/Knife4j annotations to core controllers and DTOs
complete README startup instructions
document manual test cases
prepare interview summary
```

## 25. API Documentation And Project Packaging

API documentation and project packaging have been improved.

This stage prepares the project for:

```text
local demonstration
resume project experience
interview explanation
quick API testing
```

### OpenAPI And Knife4j Annotations

Core controllers now use:

```java
@Tag
@Operation
```

Updated controllers:

```text
auth/controller/AuthController.java
resource/controller/BookingResourceController.java
schedule/controller/ResourceScheduleController.java
booking/controller/BookingOrderController.java
waitlist/controller/WaitlistController.java
notification/controller/NotificationController.java
```

Core request DTOs now use:

```java
@Schema
```

Updated DTOs:

```text
auth/dto/RegisterRequest.java
auth/dto/LoginRequest.java
resource/dto/ResourceCreateRequest.java
resource/dto/ResourceUpdateRequest.java
schedule/dto/ScheduleCreateRequest.java
booking/dto/BookingCreateRequest.java
booking/dto/BookingCancelRequest.java
waitlist/dto/WaitlistJoinRequest.java
```

### Documentation Pages

Knife4j:

```text
http://localhost:8080/doc.html
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

These paths are already allowed in `SecurityConfig`.

### README Rewrite

The project README was rewritten as a usable project homepage.

It now includes:

```text
project introduction
technology stack
implemented features
project structure
Docker Compose startup
backend startup
Knife4j and Swagger addresses
default admin account
manual test commands
core demo flow
interview talking points
```

README location:

```text
README.md
```

### Why This Stage Matters

Before this stage, the backend could run, but a reviewer or interviewer still needed to read many files to understand the project.

After this stage:

```text
README explains how to start the project
Knife4j shows the API surface
DTO examples make API testing easier
development guide records implementation decisions
```

This makes the project easier to demonstrate.

### Verification

After adding OpenAPI annotations and updating README, the following command passed:

```powershell
mvn -q test
```

RabbitMQ was still not running during the test, so logs still showed:

```text
RabbitMQ localhost:5672 connection refused
```

This only means RabbitMQ service is not started locally.

To manually test asynchronous waitlist promotion, start dependencies first:

```powershell
docker compose up -d
```

### Current Backend Completion

The main backend requirements are now implemented:

```text
authentication
authorization
admin initialization
resource management
schedule management
booking creation and cancellation
optimistic lock anti-overbooking
waitlist queue
RabbitMQ async promotion
notification records
Redis cache
rate limiting
operation logs
API documentation
Docker Compose local dependencies
README project packaging
```

## 26. Fix API Documentation Runtime Error

### Problem

When visiting:

```text
http://localhost:8080/v3/api-docs
```

the response was:

```json
{"code":50000,"message":"system error","data":null}
```

Knife4j page also only showed basic menus and did not list API fields.

### Root Cause

The backend used both:

```text
knife4j-openapi3-jakarta-spring-boot-starter 4.5.0
springdoc-openapi-starter-webmvc-ui 2.8.10
```

Knife4j 4.5.0 depends on an older springdoc API. After upgrading springdoc for Spring Boot 3.5 compatibility, Knife4j still tried to call an old springdoc method during OpenAPI generation, so `/v3/api-docs` failed at runtime.

This was not caused by controller code or DTO fields.

### Fix

To keep the project stable, the API documentation was switched to official springdoc Swagger UI:

```text
removed Knife4j dependency
kept springdoc-openapi-starter-webmvc-ui 2.8.10
removed knife4j configuration from application.yml
```

### Correct Access URLs

After restarting the backend, use:

```text
OpenAPI JSON:
http://localhost:8080/v3/api-docs

Swagger UI:
http://localhost:8080/swagger-ui.html
```

`doc.html` belongs to Knife4j and is no longer the recommended page for this project.

### Why This Choice

For this learning and interview project, the most important thing is that the API contract can be opened reliably and used by the frontend.

Swagger UI already supports:

```text
view controller APIs
view request fields
view response fields
test endpoints in browser
export OpenAPI JSON for frontend alignment
```

Knife4j can be added later only after confirming a version that is compatible with the current Spring Boot and springdoc versions.

### Next Stage

The next recommended stage is testing and polish:

```text
write service tests for booking and waitlist promotion
write manual API test cases
prepare JMeter pressure test script
record no-overbooking result
fix any manual test issues
```

This will make the project more complete for admin-side auditing and interview explanation.

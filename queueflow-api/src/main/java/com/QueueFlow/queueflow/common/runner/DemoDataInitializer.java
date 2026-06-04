package com.QueueFlow.queueflow.common.runner;

import com.QueueFlow.queueflow.resource.entity.BookingResource;
import com.QueueFlow.queueflow.resource.mapper.BookingResourceMapper;
import com.QueueFlow.queueflow.schedule.entity.ResourceSchedule;
import com.QueueFlow.queueflow.schedule.mapper.ResourceScheduleMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Demo data initializer - creates sample resources + 7-day schedules on first run.
 * Skips if resources already exist.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@Order(2)
public class DemoDataInitializer implements CommandLineRunner {

    private static final int STATUS_ENABLED = 1;
    private static final int SCHEDULE_OPEN = 1;

    private final BookingResourceMapper resourceMapper;
    private final ResourceScheduleMapper scheduleMapper;

    // ---- helper: a single time-slot pair ----
    private static LocalTime[] slot(LocalTime start, LocalTime end) {
        return new LocalTime[]{start, end};
    }

    @Override
    @Transactional
    public void run(String... args) {
        Long count = resourceMapper.selectCount(new LambdaQueryWrapper<>());
        if (count > 0) {
            log.info("Demo data already exists ({} resources), skipping.", count);
            return;
        }

        log.info("Initializing demo data...");
        LocalDateTime now = LocalDateTime.now();
        Long adminId = 1L;

        // ---- resources ----
        List<BookingResource> resources = new ArrayList<>();
        resources.add(buildResource("张医生 - 内科专家", "DOCTOR",
                "擅长心血管疾病、高血压、糖尿病等内科常见病，从医20年。", "门诊楼 3F 301室", adminId, now));
        resources.add(buildResource("李医生 - 儿科主任", "DOCTOR",
                "专注儿童常见病诊治，擅长小儿呼吸系统疾病及过敏性疾病。", "门诊楼 2F 205室", adminId, now));
        resources.add(buildResource("王医生 - 皮肤科", "DOCTOR",
                "各类皮肤病诊治：痤疮、湿疹、荨麻疹、银屑病等。", "门诊楼 4F 402室", adminId, now));

        resources.add(buildResource("社保业务窗口", "WINDOW",
                "办理社保查询、缴费、转移接续、养老金申领等业务。", "政务大厅 A区 1号窗口", adminId, now));
        resources.add(buildResource("税务咨询窗口", "WINDOW",
                "个人所得税申报咨询、企业税务登记、发票领用等业务。", "政务大厅 A区 3号窗口", adminId, now));
        resources.add(buildResource("出入境证件窗口", "WINDOW",
                "护照办理、港澳通行证签注、台湾通行证等业务。", "政务大厅 B区 5号窗口", adminId, now));

        resources.add(buildResource("A201 大会议室", "ROOM",
                "可容纳20人，投影仪+白板+视频会议系统。", "办公楼 2F A201", adminId, now));
        resources.add(buildResource("B102 洽谈室", "ROOM",
                "小型洽谈室，可容纳6人，适合面试和1对1沟通。", "办公楼 1F B102", adminId, now));

        resources.add(buildResource("Java 高级编程", "COURSE",
                "Java并发编程、JVM调优、Spring Boot实战等高级主题。", "教学楼 3F 301教室", adminId, now));
        resources.add(buildResource("Python 数据分析", "COURSE",
                "Pandas/NumPy实战、数据可视化，从入门到精通。", "教学楼 3F 305教室", adminId, now));

        for (BookingResource r : resources) {
            resourceMapper.insert(r);
        }

        // ---- schedules for next 7 days ----
        LocalDate today = LocalDate.now();
        int totalSchedules = 0;

        for (BookingResource r : resources) {
            List<LocalTime[]> slots = buildSlots(r.getType());
            int capacity = getCapacity(r.getType());

            for (int day = 0; day < 7; day++) {
                LocalDate date = today.plusDays(day);
                for (LocalTime[] s : slots) {
                    ResourceSchedule sc = new ResourceSchedule();
                    sc.setResourceId(r.getId());
                    sc.setScheduleDate(date);
                    sc.setStartTime(s[0]);
                    sc.setEndTime(s[1]);
                    sc.setCapacity(capacity);
                    sc.setAvailableCount(capacity);
                    sc.setStatus(SCHEDULE_OPEN);
                    sc.setVersion(0);
                    sc.setCreatedAt(now);
                    sc.setUpdatedAt(now);
                    scheduleMapper.insert(sc);
                    totalSchedules++;
                }
            }
        }

        log.info("Created {} resources + {} schedules (7 days).", resources.size(), totalSchedules);
        log.info("========== Demo data ready! ==========");
    }

    // ---- time-slot definitions per resource type ----
    private List<LocalTime[]> buildSlots(String type) {
        List<LocalTime[]> list = new ArrayList<>();
        switch (type) {
            case "DOCTOR":
                list.add(slot(LocalTime.of(8, 0), LocalTime.of(9, 0)));
                list.add(slot(LocalTime.of(9, 0), LocalTime.of(10, 0)));
                list.add(slot(LocalTime.of(10, 0), LocalTime.of(11, 0)));
                list.add(slot(LocalTime.of(14, 0), LocalTime.of(15, 0)));
                list.add(slot(LocalTime.of(15, 0), LocalTime.of(16, 0)));
                list.add(slot(LocalTime.of(16, 0), LocalTime.of(17, 0)));
                break;
            case "WINDOW":
                list.add(slot(LocalTime.of(8, 30), LocalTime.of(9, 30)));
                list.add(slot(LocalTime.of(9, 30), LocalTime.of(10, 30)));
                list.add(slot(LocalTime.of(10, 30), LocalTime.of(11, 30)));
                list.add(slot(LocalTime.of(14, 0), LocalTime.of(15, 0)));
                list.add(slot(LocalTime.of(15, 0), LocalTime.of(16, 0)));
                list.add(slot(LocalTime.of(16, 0), LocalTime.of(17, 0)));
                break;
            case "ROOM":
                list.add(slot(LocalTime.of(8, 0), LocalTime.of(10, 0)));
                list.add(slot(LocalTime.of(10, 0), LocalTime.of(12, 0)));
                list.add(slot(LocalTime.of(13, 0), LocalTime.of(15, 0)));
                list.add(slot(LocalTime.of(15, 0), LocalTime.of(17, 0)));
                break;
            case "COURSE":
                list.add(slot(LocalTime.of(9, 0), LocalTime.of(11, 0)));
                list.add(slot(LocalTime.of(14, 0), LocalTime.of(16, 0)));
                break;
            default:
                list.add(slot(LocalTime.of(9, 0), LocalTime.of(10, 0)));
        }
        return list;
    }

    private int getCapacity(String type) {
        return switch (type) {
            case "DOCTOR" -> 5;
            case "WINDOW" -> 10;
            case "ROOM" -> 1;
            case "COURSE" -> 30;
            default -> 5;
        };
    }

    private BookingResource buildResource(String name, String type, String description,
                                          String location, Long createdBy, LocalDateTime now) {
        BookingResource r = new BookingResource();
        r.setName(name);
        r.setType(type);
        r.setDescription(description);
        r.setLocation(location);
        r.setStatus(STATUS_ENABLED);
        r.setCreatedBy(createdBy);
        r.setCreatedAt(now);
        r.setUpdatedAt(now);
        return r;
    }
}

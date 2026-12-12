package com.emotion.entity;
/* A任务：签到记录实体类 */
import lombok.Data;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Data
public class CheckIn {
    private Long checkId;
    private Long userId;
    private LocalDate checkDate;
    private Integer fortuneType;
    private String fortuneText;
    private String emotionTag;
    private Integer isRepair;
    private LocalDateTime createTime;
}
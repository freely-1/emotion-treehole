package com.emotion.entity;
/* A任务：补签卡实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RepairCard {
    private Long cardId;
    private Long userId;
    private Integer cardCount;
    private LocalDateTime updateTime;
}
package com.emotion.entity;
/* B任务：当月收藏统计实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MonthlyCollect {
    private Long statId;
    private Long playlistId;
    private Integer collectCount;
    private String statMonth;
    private LocalDateTime updateTime;
}
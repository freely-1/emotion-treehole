package com.emotion.entity;
/* A任务：收藏记录实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserCollect {
    private Long collectId;
    private Long userId;
    private Integer collectType;
    private Long targetId;
    private LocalDateTime createTime;
}
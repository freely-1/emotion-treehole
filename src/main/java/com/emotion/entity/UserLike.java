package com.emotion.entity;
/* A任务：点赞记录实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserLike {
    private Long likeId;
    private Long userId;
    private Integer targetType;
    private Long targetId;
    private LocalDateTime createTime;
}
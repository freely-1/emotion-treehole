package com.emotion.entity;
/* A任务：树洞评论实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HoleComment {
    private Long commentId;
    private Long holeId;
    private Long userId;
    private String content;
    private Integer likeCount;
    private LocalDateTime createTime;

    // 非数据库字段
    private String userName;
    private String userAvatar;
    private boolean isLiked;
}
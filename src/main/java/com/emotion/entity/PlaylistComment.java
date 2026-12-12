package com.emotion.entity;
/* B任务：歌单评论实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PlaylistComment {
    private Long commentId;
    private Long playlistId;
    private Long userId;
    private String content;
    private Integer likeCount;
    private LocalDateTime createTime;

    private String userName;
}
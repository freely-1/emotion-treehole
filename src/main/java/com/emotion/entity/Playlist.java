package com.emotion.entity;
/* B任务：歌单实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Playlist {
    private Long playlistId;
    private Long userId;
    private String title;
    private Integer tagId;
    private String coverImg;
    private String platform;
    private Integer likeCount;
    private Integer collectCount;
    private Integer commentCount;
    private Integer shareCount;
    private Integer isTop;
    private Integer status;
    private LocalDateTime createTime;

    // 非数据库字段
    private String userName;
    private String tagName;
    private String tagColor;

    private Integer songCount;
}
package com.emotion.entity;
/* A任务：树洞实体类 - 增加title字段 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Treehole {
    private Long holeId;
    private Long userId;
    private String title;        // 新增
    private Integer tagId;
    private String content;
    private Integer isAnonymous;
    private Integer likeCount;
    private Integer commentCount;
    private Integer collectCount;
    private Integer shareCount;
    private Integer status;
    private LocalDateTime createTime;

    private String userName;
    private String userAvatar;
    private String tagName;
    private String tagColor;
    private boolean isLiked;
    private boolean isCollected;
}
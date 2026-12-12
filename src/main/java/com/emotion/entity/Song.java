package com.emotion.entity;
/* B任务：歌曲实体类 */
import lombok.Data;

@Data
public class Song {
    private Long songId;
    private Long playlistId;
    private String songName;
    private String singer;
    private Integer sortOrder;
}
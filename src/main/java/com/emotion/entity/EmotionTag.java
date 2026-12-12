package com.emotion.entity;
/* A任务：情绪标签实体类 */
import lombok.Data;

@Data
public class EmotionTag {
    private Integer tagId;
    private String tagName;
    private String color;
    private Integer sortOrder;
}
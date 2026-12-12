package com.emotion.mapper;
/* A任务：情绪标签数据访问接口 */
import com.emotion.entity.EmotionTag;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

@Mapper
public interface EmotionTagMapper {
    List<EmotionTag> selectAll();
    EmotionTag selectById(Integer tagId);
}
package com.emotion.mapper;
/* A任务：树洞评论数据访问接口 */
import com.emotion.entity.HoleComment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface HoleCommentMapper {
    int insert(HoleComment comment);
    List<HoleComment> selectByHoleId(@Param("holeId") Long holeId, @Param("sortType") String sortType);
    int updateLikeCount(@Param("commentId") Long commentId, @Param("delta") Integer delta);
    List<HoleComment> selectByUserId(Long userId);
}
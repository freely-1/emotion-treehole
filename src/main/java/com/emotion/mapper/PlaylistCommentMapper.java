package com.emotion.mapper;
/* B任务：歌单评论数据访问接口 */
import com.emotion.entity.PlaylistComment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PlaylistCommentMapper {
    int insert(PlaylistComment comment);
    List<PlaylistComment> selectByPlaylistId(Long playlistId);
    List<PlaylistComment> selectByUserId(Long userId);
    int updateLikeCount(@Param("commentId") Long commentId, @Param("delta") Integer delta);
}
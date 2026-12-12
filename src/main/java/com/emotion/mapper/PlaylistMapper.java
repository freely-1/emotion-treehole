package com.emotion.mapper;
/* B任务：歌单数据访问接口 */
import com.emotion.entity.Playlist;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PlaylistMapper {

    int insert(Playlist playlist);

    List<Playlist> selectByTagId(@Param("tagId") Integer tagId,
                                 @Param("offset") Integer offset,
                                 @Param("limit") Integer limit);

    List<Playlist> selectAll(@Param("offset") Integer offset,
                             @Param("limit") Integer limit);

    Playlist selectById(Long playlistId);

    int updateLikeCount(@Param("playlistId") Long playlistId, @Param("delta") Integer delta);

    int updateCollectCount(@Param("playlistId") Long playlistId, @Param("delta") Integer delta);

    int updateCommentCount(@Param("playlistId") Long playlistId, @Param("delta") Integer delta);

    int updateShareCount(@Param("playlistId") Long playlistId, @Param("delta") Integer delta);

    int updateTopStatus(@Param("playlistId") Long playlistId, @Param("isTop") Integer isTop);

    int updateStatus(@Param("playlistId") Long playlistId, @Param("status") Integer status);

    // 【新增】管理后台：查询所有歌单（包含用户和标签信息）
    List<Playlist> selectAllForAdmin();

    // 【新增】查询当月收藏最多的歌单
    List<Playlist> selectTopByMonth(@Param("month") String month);
}
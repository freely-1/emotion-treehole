package com.emotion.mapper;
/* B任务：歌曲数据访问接口 */
import com.emotion.entity.Song;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

@Mapper
public interface SongMapper {
    int insert(Song song);
    List<Song> selectByPlaylistId(Long playlistId);
    int deleteByPlaylistId(Long playlistId);
}
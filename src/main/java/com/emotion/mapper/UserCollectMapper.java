package com.emotion.mapper;
/* A任务：收藏记录数据访问接口 */
import com.emotion.entity.UserCollect;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;
import java.util.Map;

@Mapper
public interface UserCollectMapper {
    int insert(UserCollect collect);
    int delete(@Param("userId") Long userId, @Param("collectType") Integer collectType, @Param("targetId") Long targetId);
    int exists(@Param("userId") Long userId, @Param("collectType") Integer collectType, @Param("targetId") Long targetId);
    List<UserCollect> selectByUserAndType(@Param("userId") Long userId, @Param("collectType") Integer collectType);

    // 新增：查询收藏的树洞详情（带内容）
    List<Map<String, Object>> selectTreeholeCollects(@Param("userId") Long userId);

    // 新增：查询收藏的歌单详情（带内容）
    List<Map<String, Object>> selectPlaylistCollects(@Param("userId") Long userId);
}
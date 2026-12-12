package com.emotion.mapper;
/* B任务：当月收藏统计数据访问接口 */
import com.emotion.entity.MonthlyCollect;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface MonthlyCollectMapper {
    int insertOrUpdate(@Param("playlistId") Long playlistId,
                       @Param("month") String month,
                       @Param("count") Integer count);

    MonthlyCollect selectByPlaylistAndMonth(@Param("playlistId") Long playlistId,
                                            @Param("month") String month);
}
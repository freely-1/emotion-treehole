package com.emotion.mapper;
/* A任务：点赞记录数据访问接口 */
import com.emotion.entity.UserLike;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserLikeMapper {
    int insert(UserLike like);
    int delete(@Param("userId") Long userId, @Param("targetType") Integer targetType, @Param("targetId") Long targetId);
    int exists(@Param("userId") Long userId, @Param("targetType") Integer targetType, @Param("targetId") Long targetId);
}
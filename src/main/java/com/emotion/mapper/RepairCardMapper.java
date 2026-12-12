package com.emotion.mapper;
/* A任务：补签卡数据访问接口 */
import com.emotion.entity.RepairCard;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface RepairCardMapper {
    int insert(RepairCard card);
    RepairCard selectByUserId(Long userId);
    int updateCount(@Param("userId") Long userId, @Param("delta") Integer delta);
}
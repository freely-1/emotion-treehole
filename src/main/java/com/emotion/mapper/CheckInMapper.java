package com.emotion.mapper;
/* A任务：签到记录数据访问接口 */
import com.emotion.entity.CheckIn;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CheckInMapper {
    int insert(CheckIn checkIn);
    CheckIn selectByUserAndDate(@Param("userId") Long userId, @Param("date") String date);
    List<CheckIn> selectByUserAndMonth(@Param("userId") Long userId, @Param("month") String month);
}
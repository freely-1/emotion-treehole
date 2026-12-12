package com.emotion.mapper;
/* A任务：用户数据访问接口 */
import com.emotion.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface UserMapper {
    int insert(User user);
    User selectByPhone(String phone);
    User selectById(Long userId);
    List<User> selectAll();
    List<User> selectByRole(@Param("role") Integer role);
    int updateLastLoginTime(Long userId);
    int updateExp(@Param("userId") Long userId, @Param("exp") Integer exp, @Param("level") Integer level);
    int updateStatus(@Param("userId") Long userId, @Param("status") Integer status);
    int updateRole(@Param("userId") Long userId, @Param("role") Integer role);
    int deleteById(Long userId);
    int updatePassword(@Param("userId") Long userId, @Param("password") String password);
}
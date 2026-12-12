package com.emotion.entity;
/* A任务：用户实体类 */
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class User {
    private Long userId;
    private String phone;
    private String password;
    private String nickname;
    private String avatar;
    private Integer level;
    private Integer exp;
    private Integer status;
    private Integer role;
    private LocalDateTime createTime;
    private LocalDateTime lastLoginTime;
}
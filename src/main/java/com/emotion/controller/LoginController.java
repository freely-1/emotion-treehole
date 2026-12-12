package com.emotion.controller;
/* A任务：登录注册控制器 */
import com.emotion.dto.Result;
import com.emotion.entity.User;
import com.emotion.service.UserService;
import com.emotion.utils.JwtUtil;
import com.emotion.utils.RedisUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class LoginController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RedisUtil redisUtil;

    @PostMapping("/register")
    public Result register(@RequestBody Map<String, String> params) {
        try {
            String phone = params.get("phone");
            String password = params.get("password");
            String nickname = params.get("nickname");
            Long userId = userService.register(phone, password, nickname);
            return Result.success("注册成功，用户ID：" + userId);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/login")
    public Result login(@RequestBody Map<String, String> params) {
        try {
            String phone = params.get("phone");
            String password = params.get("password");
            String code = params.get("code");

            String token;
            Integer role = 0; // 默认普通用户

            if (password != null && !password.isEmpty()) {
                token = userService.loginByPassword(phone, password);
            } else if (code != null && !code.isEmpty()) {
                token = userService.loginByCode(phone, code);
            } else {
                return Result.error("请提供密码或验证码");
            }

            // 获取用户角色
            Long userId = jwtUtil.parseToken(token);
            User user = userService.getUserInfo(userId);
            if (user != null) {
                role = user.getRole();
            }

            // 返回token和角色信息
            Map<String, Object> result = new java.util.HashMap<>();
            result.put("token", token);
            result.put("role", role); // 0=普通用户, 1=管理员
            result.put("userId", userId);

            return Result.success(result);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/logout")
    public Result logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            redisUtil.delete("token:" + token);
        }
        return Result.success("退出成功");
    }

    @GetMapping("/info")
    public Result getInfo(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return Result.error(401, "请先登录");
        }

        String token = authHeader.substring(7);
        Long userId = jwtUtil.parseToken(token);

        if (userId == null) {
            return Result.error(401, "登录已过期");
        }

        return Result.success(userService.getUserInfo(userId));
    }
}
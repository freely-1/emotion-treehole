package com.emotion.controller;
/* A任务：用户中心控制器 */
import com.emotion.dto.Result;
import com.emotion.entity.User;
import com.emotion.service.UserService;
import com.emotion.service.TreeholeService;
import com.emotion.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletResponse;
import java.io.OutputStream;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private TreeholeService treeholeService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/profile")
    public Result profile(@RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        User user = userService.getUserInfo(userId);
        return Result.success(user);
    }

    @GetMapping("/treeholes")
    public Result myTreeholes(@RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        return Result.success(treeholeService.getUserTreeholes(userId));
    }

    @GetMapping("/comments")
    public Result myComments(@RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        return Result.success(treeholeService.getUserComments(userId));
    }

    @GetMapping("/export")
    public void exportData(@RequestHeader("Authorization") String authHeader, HttpServletResponse response) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));

            response.setContentType("text/csv;charset=utf-8");
            response.setHeader("Content-Disposition", "attachment;filename=emotion_data.csv");

            OutputStream os = response.getOutputStream();
            // 写入BOM头，解决Excel乱码
            os.write(new byte[]{(byte) 0xEF, (byte) 0xBB, (byte) 0xBF});

            StringBuilder sb = new StringBuilder();
            sb.append("日期,情绪标签,树洞数量\n");
            // 这里简化处理，实际应从数据库统计
            sb.append("2024-01-01,开心,3\n");
            sb.append("2024-01-02,悲伤,1\n");

            os.write(sb.toString().getBytes("UTF-8"));
            os.flush();
            os.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @PostMapping("/online")
    public Result online(@RequestHeader("Authorization") String authHeader, @RequestBody Map<String, Integer> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        Integer minutes = params.getOrDefault("minutes", 1);
        userService.addExp(userId, minutes);
        return Result.success();
    }

    @PostMapping("/changePassword")
    public Result changePassword(@RequestHeader("Authorization") String authHeader, @RequestBody Map<String, String> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        String oldPassword = params.get("oldPassword");
        String newPassword = params.get("newPassword");
        userService.changePassword(userId, oldPassword, newPassword);
        return Result.success("密码修改成功");
    }
}
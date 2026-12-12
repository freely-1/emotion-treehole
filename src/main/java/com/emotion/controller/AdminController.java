package com.emotion.controller;
/* B任务：管理后台控制器 */
import com.emotion.dto.Result;
import com.emotion.entity.User;
import com.emotion.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @PostMapping("/login")
    public Result login(@RequestBody Map<String, String> params) {
        String username = params.get("username");
        String password = params.get("password");
        if (adminService.login(username, password)) {
            return Result.success("admin-token");
        }
        return Result.error("用户名或密码错误");
    }

    @GetMapping("/dashboard")
    public Result dashboard() {
        return Result.success(adminService.getDashboard());
    }

    // ========== 图表接口 ==========
    @GetMapping("/chart/userMonthly")
    public Result userMonthly() { return Result.success(adminService.getUserMonthlyGrowth()); }

    @GetMapping("/chart/treeholeDaily")
    public Result treeholeDaily() { return Result.success(adminService.getTreeholeDailyGrowth()); }

    @GetMapping("/chart/playlistMonthly")
    public Result playlistMonthly() { return Result.success(adminService.getPlaylistMonthlyGrowth()); }

    @GetMapping("/chart/commentDaily")
    public Result commentDaily() { return Result.success(adminService.getCommentDailyGrowth()); }

    // ========== 用户管理接口 ==========
    @GetMapping("/users")
    public Result users() {
        List<User> users = adminService.getAllUsers();
        for (User u : users) u.setPassword(null);
        return Result.success(users);
    }

    @PostMapping("/user/disable")
    public Result disableUser(@RequestBody Map<String, Long> params) {
        adminService.disableUser(params.get("userId"));
        return Result.success("已禁用");
    }

    @PostMapping("/user/enable")
    public Result enableUser(@RequestBody Map<String, Long> params) {
        adminService.enableUser(params.get("userId"));
        return Result.success("已启用");
    }

    @PostMapping("/user/setAdmin")
    public Result setAdmin(@RequestBody Map<String, Long> params) {
        adminService.setUserRole(params.get("userId"), 1);
        return Result.success("已设为管理员");
    }

    @PostMapping("/user/setUser")
    public Result setUser(@RequestBody Map<String, Long> params) {
        adminService.setUserRole(params.get("userId"), 0);
        return Result.success("已设为普通用户");
    }

    // ========== 员工账户接口 ==========
    @GetMapping("/adminUsers")
    public Result adminUsers() {
        List<User> list = adminService.getAllAdminUsers();
        for (User u : list) u.setPassword(null);
        return Result.success(list);
    }

    @PostMapping("/adminUser/add")
    public Result addAdminUser(@RequestBody Map<String, String> params) {
        try {
            adminService.addAdminUser(params.get("phone"), params.get("password"), params.get("nickname"));
            return Result.success("管理员添加成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/adminUser/remove")
    public Result removeAdminUser(@RequestBody Map<String, Long> params) {
        try {
            adminService.removeAdminUser(params.get("userId"));
            return Result.success("已取消管理员权限");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/adminUser/delete")
    public Result deleteAdminUser(@RequestBody Map<String, Long> params) {
        adminService.deleteUser(params.get("userId"));
        return Result.success("账号已删除");
    }

    // ========== 原有接口 ==========
    @GetMapping("/treeholes")
    public Result treeholes() { return Result.success(adminService.getAllTreeholes()); }

    @GetMapping("/playlists")
    public Result playlists() { return Result.success(adminService.getAllPlaylists()); }

    @GetMapping("/tags")
    public Result tags() { return Result.success(adminService.getAllTags()); }

    @PostMapping("/tag/add")
    public Result addTag(@RequestBody Map<String, String> params) {
        adminService.addTag(params.get("tagName"), params.get("color"));
        return Result.success();
    }

    @PostMapping("/tag/delete")
    public Result deleteTag(@RequestBody Map<String, Integer> params) {
        adminService.deleteTag(params.get("tagId"));
        return Result.success();
    }

    @PostMapping("/treehole/delete")
    public Result deleteTreehole(@RequestBody Map<String, Long> params) {
        adminService.deleteTreehole(params.get("holeId"));
        return Result.success();
    }

    @PostMapping("/playlist/delete")
    public Result deletePlaylist(@RequestBody Map<String, Long> params) {
        adminService.deletePlaylist(params.get("playlistId"));
        return Result.success();
    }
}
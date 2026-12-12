package com.emotion.controller;
/* 合并任务：页面跳转控制器 */
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping("/")
    public String index() { return "index"; }

    @GetMapping("/index")
    public String indexPage() { return "index"; }

    @GetMapping("/square")
    public String square() { return "square"; }

    @GetMapping("/fortune")
    public String fortune() { return "fortune"; }

    @GetMapping("/planet")
    public String planet() { return "planet"; }

    @GetMapping("/profile")
    public String profile() { return "profile"; }

    @GetMapping("/playlist_detail")
    public String playlistDetail() { return "playlist_detail"; }

    @GetMapping("/admin")
    public String adminLogin() { return "admin/login"; }

    @GetMapping("/admin/dashboard")
    public String adminDashboard() { return "admin/dashboard"; }

    @GetMapping("/admin/user_manage")
    public String adminUserManage() { return "admin/user_manage"; }

    @GetMapping("/admin/playlist_manage")
    public String adminPlaylistManage() { return "admin/playlist_manage"; }

    @GetMapping("/admin/comment_manage")
    public String adminCommentManage() { return "admin/comment_manage"; }

    @GetMapping("/admin/tag_manage")
    public String adminTagManage() { return "admin/tag_manage"; }

    @GetMapping("/admin/treehole_manage")
    public String adminTreeholeManage() { return "admin/treehole_manage"; }

    @GetMapping("/admin/admin_manage")
    public String adminAdminManage() { return "admin/admin_manage"; }
}
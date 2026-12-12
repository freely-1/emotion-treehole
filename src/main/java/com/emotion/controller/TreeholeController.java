package com.emotion.controller;
/* A任务：广场控制器 */
import com.emotion.dto.Result;
import com.emotion.service.TreeholeService;
import com.emotion.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class TreeholeController {

    @Autowired
    private TreeholeService treeholeService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/treehole/list")
    public Result list(@RequestParam(required = false) Integer tagId,
                       @RequestParam(defaultValue = "1") Integer sortType,
                       @RequestParam(defaultValue = "1") Integer page,
                       @RequestParam(defaultValue = "20") Integer pageSize,
                       @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserId(authHeader);
        return Result.success(treeholeService.getList(tagId, sortType, page, pageSize, userId));
    }

    @GetMapping("/treehole/detail/{holeId}")
    public Result detail(@PathVariable Long holeId,
                         @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserId(authHeader);
        return Result.success(treeholeService.getDetail(holeId, userId));
    }

    @PostMapping("/treehole/publish")
    public Result publish(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            String title = (String) params.get("title");
            Integer tagId = (Integer) params.get("tagId");
            String content = (String) params.get("content");
            Integer isAnonymous = (Integer) params.getOrDefault("isAnonymous", 0);

            Long holeId = treeholeService.publish(userId, title, tagId, content, isAnonymous);
            return Result.success("发布成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/treehole/like")
    public Result like(@RequestHeader("Authorization") String authHeader,
                       @RequestBody Map<String, Long> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        Long holeId = params.get("holeId");
        return Result.success(treeholeService.like(userId, holeId));
    }

    @PostMapping("/treehole/collect")
    public Result collect(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Long> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        Long holeId = params.get("holeId");
        return Result.success(treeholeService.collect(userId, holeId));
    }

    @PostMapping("/treehole/share")
    public Result share(@RequestHeader(value = "Authorization", required = false) String authHeader,
                        @RequestBody Map<String, Long> params) {
        Long holeId = params.get("holeId");
        return Result.success(treeholeService.share(holeId));
    }

    @PostMapping("/treehole/comment")
    public Result comment(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            Long holeId = Long.valueOf(params.get("holeId").toString());
            String content = (String) params.get("content");

            Long commentId = treeholeService.comment(userId, holeId, content);
            return Result.success("评论成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/emotionTag/list")
    public Result tags() {
        return Result.success(treeholeService.getAllTags());
    }

    private Long getUserId(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtUtil.parseToken(authHeader.substring(7));
        }
        return null;
    }
}
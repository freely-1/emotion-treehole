package com.emotion.controller;
/* B任务：歌单控制器 */
import com.emotion.dto.Result;
import com.emotion.service.PlaylistService;
import com.emotion.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/playlist")
public class PlaylistController {

    @Autowired
    private PlaylistService playlistService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/list")
    public Result list(@RequestParam(required = false) Integer tagId,
                       @RequestParam(defaultValue = "1") Integer page,
                       @RequestParam(defaultValue = "20") Integer pageSize) {
        return Result.success(playlistService.getList(tagId, page, pageSize));
    }

    @GetMapping("/detail/{playlistId}")
    public Result detail(@PathVariable Long playlistId) {
        return Result.success(playlistService.getDetail(playlistId));
    }

    @GetMapping("/top")
    public Result top() {
        return Result.success(playlistService.getTopPlaylist());
    }

    @PostMapping("/upload")
    public Result upload(@RequestHeader("Authorization") String authHeader,
                         @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            String title = (String) params.get("title");
            Integer tagId = (Integer) params.get("tagId");
            String platform = (String) params.get("platform");
            String coverImg = (String) params.getOrDefault("coverImg", null);
            List<Map<String, String>> songs = (List<Map<String, String>>) params.get("songs");

            String coverPath = "/images/default-cover.png";
            if (coverImg != null && !coverImg.isEmpty() && coverImg.startsWith("data:image")) {
                coverPath = saveBase64Image(coverImg, userId);
            }

            Long playlistId = playlistService.upload(userId, title, tagId, platform, coverPath, songs);
            return Result.success("上传成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/like")
    public Result like(@RequestHeader("Authorization") String authHeader,
                       @RequestBody Map<String, Long> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        Long playlistId = params.get("playlistId");
        return Result.success(playlistService.like(userId, playlistId));
    }

    @PostMapping("/collect")
    public Result collect(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Long> params) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        Long playlistId = params.get("playlistId");
        return Result.success(playlistService.collect(userId, playlistId));
    }

    @PostMapping("/comment")
    public Result comment(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            Long playlistId = Long.valueOf(params.get("playlistId").toString());
            String content = (String) params.get("content");
            playlistService.comment(userId, playlistId, content);
            return Result.success("评论成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    private String saveBase64Image(String base64, Long userId) {
        try {
            String[] parts = base64.split(",");
            byte[] bytes = Base64.getDecoder().decode(parts[1]);
            String fileName = "playlist_" + userId + "_" + System.currentTimeMillis() + ".jpg";
            String uploadDir = System.getProperty("user.dir") + "/src/main/resources/static/images/uploads/";
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();
            FileOutputStream fos = new FileOutputStream(uploadDir + fileName);
            fos.write(bytes);
            fos.close();
            return "/images/uploads/" + fileName;
        } catch (Exception e) {
            return "/images/default-cover.png";
        }
    }
}
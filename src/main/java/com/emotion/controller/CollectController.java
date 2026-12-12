package com.emotion.controller;
/* B任务：收藏整合控制器 */
import com.emotion.dto.Result;
import com.emotion.entity.UserCollect;
import com.emotion.mapper.UserCollectMapper;
import com.emotion.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collect")
public class CollectController {

    @Autowired
    private UserCollectMapper userCollectMapper;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/list")
    public Result list(@RequestHeader("Authorization") String authHeader,
                       @RequestParam Integer type) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        List<UserCollect> allList = userCollectMapper.selectByUserAndType(userId, type);

        // 后端限制只返回前5条
        if (allList.size() > 5) {
            allList = allList.subList(0, 5);
        }

        return Result.success(allList);
    }
}
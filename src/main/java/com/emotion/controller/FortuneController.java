package com.emotion.controller;
/* A任务：卜运控制器 */
import com.emotion.dto.Result;
import com.emotion.service.FortuneService;
import com.emotion.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/fortune")
public class FortuneController {

    @Autowired
    private FortuneService fortuneService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/calendar")
    public Result calendar(@RequestHeader(value = "Authorization", required = false) String authHeader,
                           @RequestParam(defaultValue = "") String month) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return Result.error(401, "请先登录");
        }

        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        if (month.isEmpty()) {
            month = java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM"));
        }

        return Result.success(fortuneService.getCalendar(userId, month));
    }

    @PostMapping("/draw")
    public Result draw(@RequestHeader("Authorization") String authHeader) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            return Result.success(fortuneService.drawFortune(userId));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/confirm")
    public Result confirm(@RequestHeader("Authorization") String authHeader,
                          @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            String emotionTag = (String) params.get("emotionTag");
            Integer fortuneType = (Integer) params.get("fortuneType");
            String fortuneText = (String) params.get("fortuneText");

            fortuneService.confirmCheckIn(userId, emotionTag, fortuneType, fortuneText);
            return Result.success("签到成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/repair")
    public Result repair(@RequestHeader("Authorization") String authHeader,
                         @RequestBody Map<String, String> params) {
        try {
            Long userId = jwtUtil.parseToken(authHeader.substring(7));
            String date = params.get("date");

            fortuneService.repairCheckIn(userId, date);
            return Result.success("补签成功");
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/card")
    public Result cardCount(@RequestHeader("Authorization") String authHeader) {
        Long userId = jwtUtil.parseToken(authHeader.substring(7));
        return Result.success(fortuneService.getRepairCardCount(userId));
    }
}
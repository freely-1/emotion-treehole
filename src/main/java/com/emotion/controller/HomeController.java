package com.emotion.controller;
/* B任务：首页控制器 */
import com.emotion.dto.Result;
import com.emotion.service.HomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/home")
public class HomeController {

    @Autowired
    private HomeService homeService;

    @GetMapping("/data")
    public Result homeData() {
        return Result.success(homeService.getHomeData());
    }
}
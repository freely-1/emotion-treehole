package com.emotion.config;
/* 合并任务：Web配置类，注册拦截器，A和B的拦截器都在这注册 */
import com.emotion.interceptor.LoginInterceptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Autowired
    private LoginInterceptor loginInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(loginInterceptor)
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/",
                        "/index",
                        "/square",
                        "/fortune",
                        "/planet",
                        "/profile",
                        "/api/user/register",
                        "/api/user/login",
                        "/api/user/logout",
                        "/api/home/**",
                        "/api/treehole/list",
                        "/api/treehole/detail/**",
                        "/api/playlist/list",
                        "/api/playlist/detail/**",
                        "/api/playlist/top",
                        "/api/emotionTag/list",
                        "/api/fortune/calendar",
                        "/static/**",
                        "/css/**",
                        "/js/**",
                        "/images/**",
                        "/favicon.ico",
                        "/admin/**",
                        "/api/admin/**"
                );
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/");
        registry.addResourceHandler("/images/**")
                .addResourceLocations("classpath:/static/images/");
        registry.addResourceHandler("/images/uploads/**")
                .addResourceLocations("file:" + System.getProperty("user.dir") + "/src/main/resources/static/images/uploads/");
    }

}
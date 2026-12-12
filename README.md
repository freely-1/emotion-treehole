# Emotion Treehole 情绪树洞

一个面向大学生的情绪表达、互动交流与治愈内容分享平台。项目以“树洞”为核心场景，支持匿名表达、情绪分类、点赞评论、签到抽签、音乐歌单分享以及管理后台，帮助用户在低压力的环境中记录情绪、获得互动反馈，并通过音乐和治愈文案缓解压力。

> 项目定位：Java Web 课程设计 / 全栈实践项目  
> 技术架构：Spring Boot + MyBatis + MySQL + Redis + Thymeleaf  
> 项目版本：1.0.0

## 项目简介

Emotion Treehole 是一个前后端一体化 Web 系统。用户可以注册登录，在广场中发布实名或匿名树洞，根据开心、愤怒、悲伤、焦虑、平静等情绪标签浏览内容，并进行点赞、收藏、评论和分享。

除情绪树洞外，系统还提供每日运势抽签、情绪签到日历、补签卡、个人等级成长、音乐歌单上传与搜索等功能。管理员可以通过后台查看平台数据、用户增长、树洞发布量、歌单上传量和评论增长情况，并对用户、管理员、树洞和歌单进行管理。

## 功能特性

### 用户与认证

- 手机号和密码注册、登录
- 验证码登录，未注册手机号可自动注册
- JWT 登录凭证签发
- Redis 保存登录 Token
- 登录拦截器与游客浏览控制
- 用户信息查询、密码修改
- 用户等级与经验值成长
- 账号禁用、角色切换
- 个人中心数据导出接口

> 演示环境中，验证码登录的固定验证码为 `123456`。

### 情绪树洞

- 发布实名或匿名树洞
- 树洞标题与内容长度校验
- 情绪标签分类与筛选
- 按最新或热度排序
- 分页浏览树洞列表
- 查看树洞详情与评论
- 点赞、取消点赞
- 收藏、取消收藏
- 评论树洞
- 分享链接生成与分享次数统计
- 个人树洞与个人评论记录
- 匿名内容统一显示为“匿名用户”
- 内容软删除状态管理

### 情绪签到与抽签

- 每日运势抽签
- 上上签、上签、中签、下签、下下签五个运势等级
- 每日签到与情绪标签记录
- 同一天重复签到校验
- 月度签到日历
- 连续签到奖励补签卡
- 使用补签卡补签历史日期
- 补签卡数量上限控制

### 音乐歌单

- 音乐星球页面
- 歌单列表、歌单详情和热门歌单
- 歌单上传与默认封面
- 自定义歌单封面
- 歌曲名称、歌手和排序信息管理
- 歌单点赞、收藏和评论
- 按歌曲名、歌手、歌单名和上传者搜索
- 热门歌曲计算
- 使用 Redis 统计歌单搜索热度
- 月度歌单收藏统计
- 当月热门歌单查询

### 个人中心

- 用户资料展示
- 等级、经验值和用户角色展示
- 我的树洞
- 我的评论
- 我的点赞与收藏
- 在线时长转换为经验值
- 主题切换
- 私人背景和用户展示信息保存
- CSV 数据导出接口

### 管理后台

- 管理员登录
- 平台数据概览
- 用户每月注册量图表
- 树洞每日发布量图表
- 歌单每月上传量图表
- 评论每日增长量图表
- 用户列表、禁用和启用
- 普通用户与管理员角色切换
- 管理员账户添加、移除和删除
- 树洞数据管理
- 歌单数据管理
- 情绪标签数据展示
- 评论数据展示
- ECharts 数据可视化

## 技术栈

### 后端

| 技术 | 版本 / 说明 |
| --- | --- |
| Java | 1.8 |
| Spring Boot | 2.7.18 |
| Spring MVC | Spring Boot Web |
| MyBatis | MyBatis Spring Boot Starter 2.3.1 |
| MySQL Connector | 8.0.33 |
| Redis | Spring Data Redis + Lettuce |
| JWT | jjwt 0.9.1 |
| Lombok | 1.18.30 |
| 构建工具 | Maven |
| Web 容器 | 内嵌 Tomcat |

### 前端

- Thymeleaf 服务端模板
- 原生 HTML5
- 原生 CSS3
- 原生 JavaScript
- XMLHttpRequest / Fetch API
- ECharts 5.4.3
- localStorage 保存登录状态和部分用户展示配置

### 数据存储

- MySQL 8：业务数据持久化
- Redis：登录 Token、歌单搜索热度等临时数据
- MyBatis XML：SQL 映射与动态查询

## 系统架构

```text
浏览器
  │
  ├── Thymeleaf 页面
  ├── HTML / CSS / JavaScript
  └── ECharts 管理后台图表
          │
          ▼
Spring MVC Controller
          │
          ▼
Service 业务层
          │
          ├── MyBatis Mapper
          │       │
          │       ▼
          │     MySQL 8
          │
          └── Redis / JWT
```

项目采用典型的分层结构：

- `Controller`：接收请求、校验参数、返回统一结果
- `Service`：处理核心业务逻辑与事务
- `Mapper`：访问 MySQL 数据
- `Entity`：数据库实体
- `DTO`：统一接口返回结果
- `Interceptor`：JWT 登录拦截
- `Config`：Web、Redis 与资源访问配置

## 项目结构

```text
emotion-treehole
├── emotion_treehole.sql
├── pom.xml
├── README.md
└── src
    ├── main
    │   ├── java/com/emotion
    │   │   ├── Application.java
    │   │   ├── config
    │   │   ├── controller
    │   │   ├── dto
    │   │   ├── entity
    │   │   ├── interceptor
    │   │   ├── mapper
    │   │   ├── service
    │   │   └── utils
    │   └── resources
    │       ├── application.yml
    │       ├── mapper
    │       ├── static
    │       │   ├── css
    │       │   ├── images
    │       │   └── js
    │       └── templates
    │           ├── admin
    │           └── common
    └── test
```

## 页面入口

| 页面 | 地址 |
| --- | --- |
| 首页 | `/` 或 `/index` |
| 情绪广场 | `/square` |
| 卜运与签到 | `/fortune` |
| 音乐星球 | `/planet` |
| 个人中心 | `/profile` |
| 歌单详情 | `/playlist_detail` |
| 管理后台登录 | `/admin` |
| 数据概览 | `/admin/dashboard` |
| 用户管理 | `/admin/user_manage` |
| 树洞管理 | `/admin/treehole_manage` |
| 歌单管理 | `/admin/playlist_manage` |
| 标签管理 | `/admin/tag_manage` |
| 评论管理 | `/admin/comment_manage` |
| 员工账户管理 | `/admin/admin_manage` |

## 主要接口

| 模块 | 接口前缀 | 主要功能 |
| --- | --- | --- |
| 用户与认证 | `/api/user` | 注册、登录、退出、用户信息、个人中心、修改密码 |
| 首页聚合 | `/api/home` | 最新树洞、热门树洞、歌单和情绪标签 |
| 情绪树洞 | `/api/treehole`、`/api` | 发布、列表、详情、点赞、收藏、评论、分享 |
| 情绪签到 | `/api/fortune` | 抽签、签到、日历、补签、补签卡查询 |
| 音乐歌单 | `/api/playlist` | 上传、详情、点赞、收藏、评论、热门歌单 |
| 音乐搜索 | `/api/music` | 热门歌单、热门歌曲、歌曲搜索 |
| 收藏记录 | `/api/collect` | 用户收藏列表 |
| 管理后台 | `/api/admin` | 数据统计、图表、用户、管理员、树洞、歌单和标签管理 |

## 数据库设计

数据库名称：

```sql
emotion_treehole
```

项目共包含 12 张业务表：

| 数据表 | 说明 |
| --- | --- |
| `user` | 用户、管理员、等级、经验和账号状态 |
| `emotion_tag` | 情绪标签及颜色 |
| `treehole` | 树洞内容、匿名状态和互动统计 |
| `hole_comment` | 树洞评论 |
| `user_like` | 用户点赞记录 |
| `user_collect` | 用户收藏记录 |
| `check_in` | 每日签到、运势和情绪标签 |
| `repair_card` | 用户补签卡 |
| `playlist` | 音乐歌单 |
| `song` | 歌单歌曲 |
| `playlist_comment` | 歌单评论 |
| `monthly_collect` | 歌单月度收藏统计 |

数据库脚本文件为：

```text
emotion_treehole.sql
```

脚本中包含表结构、索引、示例用户、树洞、签到、歌单和歌曲数据。

## 核心业务规则

- 树洞标题不能为空，最长 20 个字符。
- 树洞内容长度为 10 至 500 个字符。
- 评论内容不能为空，最长 300 个字符。
- 匿名发布时，数据库中的 `user_id` 保存为 `0`，展示名称统一为“匿名用户”。
- 用户每天只能正常签到一次。
- 连续签到达到 7 天可增加补签卡，补签卡数量上限为 2。
- 歌单名称长度为 2 至 50 个字符。
- 每个歌单至少需要包含一首歌曲。
- 点赞与收藏通过 `(user_id, target_type, target_id)` 唯一索引防止重复记录。
- 树洞和歌单使用 `status` 字段进行软删除。

## 环境要求

- JDK 8
- Maven 3.6+
- MySQL 8.x
- Redis 6.x+
- 支持现代 JavaScript 的浏览器

## 本地运行

### 1. 创建数据库

在 MySQL 中创建数据库：

```sql
CREATE DATABASE IF NOT EXISTS emotion_treehole
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;
```

### 2. 导入数据库脚本

```bash
mysql -u root -p emotion_treehole < emotion_treehole.sql
```

### 3. 修改数据库配置

编辑：

```text
src/main/resources/application.yml
```

当前默认配置为：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3307/emotion_treehole?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai&useSSL=false
    username: root
    password: 123456
```

如果本地 MySQL 使用默认端口，请将 `3307` 修改为 `3306`，并同步修改用户名和密码。

### 4. 启动 Redis

默认 Redis 配置：

```text
host: localhost
port: 6379
database: 0
```

请确保本地 Redis 已经启动。

### 5. 启动项目

在项目根目录执行：

```bash
mvn spring-boot:run
```

启动成功后访问：

```text
http://localhost:8080
```

### 6. 打包运行

```bash
mvn clean package
java -jar target/emotion-treehole-1.0.0.jar
```

## 管理员登录

管理后台入口：

```text
http://localhost:8080/admin
```

当前课程演示版本使用固定管理员账号：

```text
用户名：admin
密码：admin123
```

> 该账号目前硬编码在 `AdminService` 中，仅适合本地演示和学习使用。

## 配置说明

主要配置文件：

```text
src/main/resources/application.yml
```

当前配置包括：

- 服务端口：`8080`
- MySQL 数据库：`emotion_treehole`
- MySQL 端口：`3307`
- Redis：`localhost:6379`
- MyBatis XML 路径：`classpath:mapper/*.xml`
- 实体包别名：`com.emotion.entity`
- 开启数据库字段下划线转驼峰映射
- 开启 MyBatis SQL 控制台日志

上传歌单封面默认保存到：

```text
src/main/resources/static/images/uploads/
```

## 已完成内容

- 完成 Spring Boot 项目基础架构和 Maven 依赖配置
- 完成用户注册、密码登录、验证码登录和 JWT 登录认证
- 完成树洞发布、列表、详情、点赞、收藏、评论和分享
- 完成情绪标签分类与查询
- 完成每日抽签、签到日历和补签卡机制
- 完成用户等级与经验值成长
- 完成个人中心查询和密码修改
- 完成音乐歌单上传、搜索、详情、点赞、收藏和评论
- 完成 Redis 歌单搜索热度统计
- 完成管理后台数据概览与 ECharts 图表
- 完成用户、管理员、树洞和歌单管理页面
- 完成 MySQL 数据库设计、索引和示例数据
- 完成前后端接口联调和页面开发

## 已知限制

当前版本定位为课程设计与全栈实践项目，部署到生产环境前建议继续改进：

- 项目密码目前使用 MD5 摘要存储，建议升级为 BCrypt 或 Argon2。
- 管理员登录凭据目前硬编码，建议改为数据库用户和角色校验。
- `/api/admin/**` 当前在登录拦截器中被整体放行，建议增加独立管理员鉴权。
- 个人数据导出接口目前返回示例 CSV，尚未根据用户数据动态统计。
- 管理后台新增标签、删除标签和删除树洞的部分服务方法仍为占位实现。
- 数据库账号、密码和演示数据直接写在项目配置或 SQL 中，正式部署时应通过环境变量管理。
- 当前 `src/test` 目录尚未包含自动化测试代码。

## 后续可扩展方向

- 引入 Spring Security 和 RBAC 权限模型
- 增加举报、审核、敏感词过滤与内容风控
- 增加用户关注、私信和消息通知
- 增加图片、音频等多媒体树洞
- 增加分页总数与游标分页
- 使用对象存储管理用户上传资源
- 接入真实短信验证码服务
- 增加单元测试、接口测试和前端端到端测试
- 使用 Docker Compose 一键启动 MySQL、Redis 和应用
- 增加移动端响应式布局与 PWA 支持

## 仓库地址

```text
https://github.com/freely-1/emotion-treehole
```

## 说明

本项目主要用于 Java Web、Spring Boot、MyBatis、Redis、JWT 和 Thymeleaf 的综合实践，展示情绪树洞、互动社区、签到系统、音乐歌单和管理后台的完整开发流程。

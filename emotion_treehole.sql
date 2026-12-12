/*
 Navicat Premium Dump SQL

 Source Server         : emotion_treehole
 Source Server Type    : MySQL
 Source Server Version : 80042 (8.0.42)
 Source Host           : localhost:3306
 Source Schema         : emotion_treehole

 Target Server Type    : MySQL
 Target Server Version : 80042 (8.0.42)
 File Encoding         : 65001

 Date: 24/05/2026 16:12:35
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for check_in
-- ----------------------------
DROP TABLE IF EXISTS `check_in`;
CREATE TABLE `check_in`  (
  `check_id` bigint NOT NULL AUTO_INCREMENT COMMENT '签到记录唯一标识',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `check_date` date NOT NULL COMMENT '签到日期',
  `fortune_type` tinyint(1) NULL DEFAULT NULL COMMENT '签运：1上上签 2上签 3中签 4下签 5下下签',
  `fortune_text` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '签文内容',
  `emotion_tag` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '当日情绪标签',
  `is_repair` tinyint(1) NULL DEFAULT 0 COMMENT '是否补签：0否 1是',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
  PRIMARY KEY (`check_id`) USING BTREE,
  UNIQUE INDEX `uk_user_date`(`user_id` ASC, `check_date` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '签到记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of check_in
-- ----------------------------
INSERT INTO `check_in` VALUES (1, 2, '2026-05-22', 2, '时来运转，渐入佳境', '开心', 0, '2026-05-22 11:28:02');
INSERT INTO `check_in` VALUES (2, 1, '2026-05-22', 2, '贵人相助，逢凶化吉', '平静', 0, '2026-05-22 14:44:27');
INSERT INTO `check_in` VALUES (3, 2, '2026-05-23', 5, '低谷只是暂时的，坚持就是胜利', '焦虑', 0, '2026-05-23 00:22:16');
INSERT INTO `check_in` VALUES (4, 1, '2026-05-23', 1, '吉星高照，心想事成', '开心', 0, '2026-05-23 03:56:49');
INSERT INTO `check_in` VALUES (5, 1, '2026-05-24', 2, '柳暗花明，峰回路转', '开心', 0, '2026-05-24 15:20:20');

-- ----------------------------
-- Table structure for emotion_tag
-- ----------------------------
DROP TABLE IF EXISTS `emotion_tag`;
CREATE TABLE `emotion_tag`  (
  `tag_id` int NOT NULL AUTO_INCREMENT COMMENT '标签唯一标识',
  `tag_name` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '标签名称：开心、愤怒、悲伤、焦虑、平静等',
  `color` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '#FFD700' COMMENT '标签颜色',
  `sort_order` int NULL DEFAULT 0 COMMENT '排序顺序',
  PRIMARY KEY (`tag_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '情绪标签表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of emotion_tag
-- ----------------------------
INSERT INTO `emotion_tag` VALUES (1, '开心', '#FFD700', 1);
INSERT INTO `emotion_tag` VALUES (2, '愤怒', '#FF6347', 2);
INSERT INTO `emotion_tag` VALUES (3, '悲伤', '#4682B4', 3);
INSERT INTO `emotion_tag` VALUES (4, '焦虑', '#FF8C00', 4);
INSERT INTO `emotion_tag` VALUES (5, '平静', '#90EE90', 5);

-- ----------------------------
-- Table structure for hole_comment
-- ----------------------------
DROP TABLE IF EXISTS `hole_comment`;
CREATE TABLE `hole_comment`  (
  `comment_id` bigint NOT NULL AUTO_INCREMENT COMMENT '评论唯一标识',
  `hole_id` bigint NOT NULL COMMENT '所属树洞ID',
  `user_id` bigint NOT NULL COMMENT '评论者ID',
  `content` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '评论内容',
  `like_count` int NULL DEFAULT 0 COMMENT '点赞数',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`comment_id`) USING BTREE,
  INDEX `idx_hole_id`(`hole_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 16 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '树洞评论表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of hole_comment
-- ----------------------------
INSERT INTO `hole_comment` VALUES (1, 1, 2, '耶耶', 0, '2026-05-22 11:29:49');
INSERT INTO `hole_comment` VALUES (2, 1, 1, '好厉害', 0, '2026-05-22 12:32:52');
INSERT INTO `hole_comment` VALUES (3, 1, 1, '就是测试', 0, '2026-05-22 13:33:56');
INSERT INTO `hole_comment` VALUES (4, 1, 1, '还是测试', 0, '2026-05-22 13:34:00');
INSERT INTO `hole_comment` VALUES (5, 1, 1, '你别管', 0, '2026-05-22 13:34:05');
INSERT INTO `hole_comment` VALUES (6, 1, 1, '啊啊啊啊', 0, '2026-05-22 13:34:09');
INSERT INTO `hole_comment` VALUES (7, 1, 1, '哦哦哦哦哦', 0, '2026-05-22 13:34:13');
INSERT INTO `hole_comment` VALUES (8, 1, 1, '嘻嘻嘻', 0, '2026-05-22 13:34:17');
INSERT INTO `hole_comment` VALUES (9, 1, 1, '略略略', 0, '2026-05-22 13:34:22');
INSERT INTO `hole_comment` VALUES (10, 33, 1, '啊啊啊', 0, '2026-05-22 22:49:48');
INSERT INTO `hole_comment` VALUES (11, 33, 1, '强强强', 0, '2026-05-22 22:49:52');
INSERT INTO `hole_comment` VALUES (12, 33, 1, '冲冲冲', 0, '2026-05-22 22:49:56');
INSERT INTO `hole_comment` VALUES (13, 33, 1, '发发发', 0, '2026-05-22 22:50:03');
INSERT INTO `hole_comment` VALUES (14, 33, 1, '发放人', 0, '2026-05-22 22:50:11');
INSERT INTO `hole_comment` VALUES (15, 33, 1, '女娃娃儿', 0, '2026-05-22 22:50:14');

-- ----------------------------
-- Table structure for monthly_collect
-- ----------------------------
DROP TABLE IF EXISTS `monthly_collect`;
CREATE TABLE `monthly_collect`  (
  `stat_id` bigint NOT NULL AUTO_INCREMENT COMMENT '统计记录唯一标识',
  `playlist_id` bigint NOT NULL COMMENT '歌单ID',
  `collect_count` int NULL DEFAULT 0 COMMENT '当月收藏数',
  `stat_month` varchar(7) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '统计月份：2024-01',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`stat_id`) USING BTREE,
  UNIQUE INDEX `uk_playlist_month`(`playlist_id` ASC, `stat_month` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '当月收藏统计表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of monthly_collect
-- ----------------------------
INSERT INTO `monthly_collect` VALUES (1, 3, 1, '2026-05', '2026-05-24 15:31:09');
INSERT INTO `monthly_collect` VALUES (2, 2, 1, '2026-05', '2026-05-24 15:31:23');
INSERT INTO `monthly_collect` VALUES (3, 1, 1, '2026-05', '2026-05-24 15:31:30');
INSERT INTO `monthly_collect` VALUES (4, 5, 1, '2026-05', '2026-05-24 15:35:21');
INSERT INTO `monthly_collect` VALUES (5, 6, 1, '2026-05', '2026-05-24 15:35:28');
INSERT INTO `monthly_collect` VALUES (6, 4, 1, '2026-05', '2026-05-24 15:35:36');
INSERT INTO `monthly_collect` VALUES (7, 7, 1, '2026-05', '2026-05-24 15:38:32');

-- ----------------------------
-- Table structure for playlist
-- ----------------------------
DROP TABLE IF EXISTS `playlist`;
CREATE TABLE `playlist`  (
  `playlist_id` bigint NOT NULL AUTO_INCREMENT COMMENT '歌单唯一标识',
  `user_id` bigint NOT NULL COMMENT '上传者ID',
  `title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '歌单名称',
  `tag_id` int NOT NULL COMMENT '情绪标签ID',
  `cover_img` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '/images/default-cover.png' COMMENT '封面图片URL',
  `platform` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '收听平台：网易云、QQ音乐、Spotify等',
  `like_count` int NULL DEFAULT 0 COMMENT '点赞数',
  `collect_count` int NULL DEFAULT 0 COMMENT '收藏数',
  `comment_count` int NULL DEFAULT 0 COMMENT '评论数',
  `share_count` int NULL DEFAULT 0 COMMENT '转发数',
  `is_top` tinyint(1) NULL DEFAULT 0 COMMENT '是否置顶：0否 1是',
  `status` tinyint(1) NULL DEFAULT 0 COMMENT '状态：0正常 1删除',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (`playlist_id`) USING BTREE,
  INDEX `idx_tag_id`(`tag_id` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '歌单表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of playlist
-- ----------------------------
INSERT INTO `playlist` VALUES (1, 1, '快乐多巴胺', 1, '/images/default-cover.png', '网易云音乐', 0, 1, 0, 0, 0, 0, '2026-05-24 15:26:36');
INSERT INTO `playlist` VALUES (2, 1, '元气满满的一天', 1, '/images/default-cover.png', 'QQ音乐', 0, 1, 0, 0, 0, 0, '2026-05-24 15:28:43');
INSERT INTO `playlist` VALUES (3, 1, '燃起来了', 2, '/images/default-cover.png', 'Spotify', 0, 1, 0, 0, 0, 0, '2026-05-24 15:30:19');
INSERT INTO `playlist` VALUES (4, 1, '摇滚发泄区', 2, '/images/default-cover.png', '网易云音乐', 0, 1, 0, 0, 0, 0, '2026-05-24 15:33:42');
INSERT INTO `playlist` VALUES (5, 1, '摇滚发泄区', 1, '/images/default-cover.png', '网易云音乐', 0, 1, 0, 0, 0, 0, '2026-05-24 15:33:56');
INSERT INTO `playlist` VALUES (6, 1, '深夜emo', 1, '/images/default-cover.png', '网', 0, 1, 0, 0, 0, 0, '2026-05-24 15:35:09');
INSERT INTO `playlist` VALUES (7, 1, '雨天心事', 3, '/images/default-cover.png', 'QQ音乐', 0, 1, 0, 0, 0, 0, '2026-05-24 15:38:20');

-- ----------------------------
-- Table structure for playlist_comment
-- ----------------------------
DROP TABLE IF EXISTS `playlist_comment`;
CREATE TABLE `playlist_comment`  (
  `comment_id` bigint NOT NULL AUTO_INCREMENT COMMENT '评论唯一标识',
  `playlist_id` bigint NOT NULL COMMENT '所属歌单ID',
  `user_id` bigint NOT NULL COMMENT '评论者ID',
  `content` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '评论内容',
  `like_count` int NULL DEFAULT 0 COMMENT '点赞数',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`comment_id`) USING BTREE,
  INDEX `idx_playlist_id`(`playlist_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '歌单评论表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of playlist_comment
-- ----------------------------

-- ----------------------------
-- Table structure for repair_card
-- ----------------------------
DROP TABLE IF EXISTS `repair_card`;
CREATE TABLE `repair_card`  (
  `card_id` bigint NOT NULL AUTO_INCREMENT COMMENT '补签卡唯一标识',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `card_count` int NULL DEFAULT 0 COMMENT '剩余数量，上限2',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`card_id`) USING BTREE,
  UNIQUE INDEX `uk_user`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '补签卡表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of repair_card
-- ----------------------------
INSERT INTO `repair_card` VALUES (1, 1, 0, '2026-05-21 22:04:07');
INSERT INTO `repair_card` VALUES (2, 2, 0, '2026-05-21 22:43:56');
INSERT INTO `repair_card` VALUES (3, 3, 0, '2026-05-23 04:29:17');

-- ----------------------------
-- Table structure for song
-- ----------------------------
DROP TABLE IF EXISTS `song`;
CREATE TABLE `song`  (
  `song_id` bigint NOT NULL AUTO_INCREMENT COMMENT '歌曲唯一标识',
  `playlist_id` bigint NOT NULL COMMENT '所属歌单ID',
  `song_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '歌曲名称',
  `singer` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '歌手名称',
  `sort_order` int NULL DEFAULT 0 COMMENT '排序顺序',
  PRIMARY KEY (`song_id`) USING BTREE,
  INDEX `idx_playlist_id`(`playlist_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 35 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '歌曲表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of song
-- ----------------------------
INSERT INTO `song` VALUES (1, 1, '阳光总在风雨后', '许美静', 1);
INSERT INTO `song` VALUES (2, 1, '小幸运', '田馥甄', 2);
INSERT INTO `song` VALUES (3, 1, '晴天', '周杰伦', 3);
INSERT INTO `song` VALUES (4, 1, 'Good Time', 'Owl City', 4);
INSERT INTO `song` VALUES (5, 1, 'Happy', 'Pharrell Williams', 5);
INSERT INTO `song` VALUES (6, 2, '追光者', '岑宁儿', 1);
INSERT INTO `song` VALUES (7, 2, '少年', '梦然', 2);
INSERT INTO `song` VALUES (8, 2, '起风了', '买辣椒也用券', 3);
INSERT INTO `song` VALUES (9, 2, '稻香', '周杰伦', 4);
INSERT INTO `song` VALUES (10, 2, '夜空中最亮的星', '逃跑计划', 5);
INSERT INTO `song` VALUES (11, 3, 'Believer', 'Imagine Dragons', 1);
INSERT INTO `song` VALUES (12, 3, 'Natural', 'Imagine Dragons', 2);
INSERT INTO `song` VALUES (13, 3, 'In The End', 'Linkin Park', 3);
INSERT INTO `song` VALUES (14, 3, 'Numb', 'Linkin Park', 4);
INSERT INTO `song` VALUES (15, 3, 'Centuries', 'Fall Out Boy', 5);
INSERT INTO `song` VALUES (16, 4, '山海', '草东没有派对', 1);
INSERT INTO `song` VALUES (17, 4, '杀死那个石家庄人', '万能青年旅店', 2);
INSERT INTO `song` VALUES (18, 4, '追梦赤子心', 'GALA', 3);
INSERT INTO `song` VALUES (19, 4, '无地自容', '黑豹乐队', 4);
INSERT INTO `song` VALUES (20, 4, '公路之歌', '痛仰乐队', 5);
INSERT INTO `song` VALUES (21, 5, '山海', '草东没有派对', 1);
INSERT INTO `song` VALUES (22, 5, '杀死那个石家庄人', '万能青年旅店', 2);
INSERT INTO `song` VALUES (23, 5, '追梦赤子心', 'GALA', 3);
INSERT INTO `song` VALUES (24, 5, '无地自容', '黑豹乐队', 4);
INSERT INTO `song` VALUES (25, 5, '公路之歌', '痛仰乐队', 5);
INSERT INTO `song` VALUES (26, 6, '后来', '刘若英', 1);
INSERT INTO `song` VALUES (27, 6, '说谎', '林宥嘉', 2);
INSERT INTO `song` VALUES (28, 6, '十年', '陈奕迅', 3);
INSERT INTO `song` VALUES (29, 6, '可惜不是你', '梁静茹', 4);
INSERT INTO `song` VALUES (30, 6, '公路之歌', '痛仰乐队', 5);
INSERT INTO `song` VALUES (31, 6, '突然好想你', '五月天', 6);
INSERT INTO `song` VALUES (32, 7, '搁浅', '周杰伦', 1);
INSERT INTO `song` VALUES (33, 7, '洋葱', '杨宗纬', 2);
INSERT INTO `song` VALUES (34, 7, '假如爱有天意', '李健', 3);

-- ----------------------------
-- Table structure for treehole
-- ----------------------------
DROP TABLE IF EXISTS `treehole`;
CREATE TABLE `treehole`  (
  `hole_id` bigint NOT NULL AUTO_INCREMENT COMMENT '树洞唯一标识',
  `user_id` bigint NULL DEFAULT 0 COMMENT '发布者ID，匿名时存0',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '' COMMENT '树洞标题',
  `tag_id` int NOT NULL COMMENT '情绪标签ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '树洞内容，最多500字',
  `is_anonymous` tinyint(1) NULL DEFAULT 0 COMMENT '是否匿名：0否 1是',
  `like_count` int NULL DEFAULT 0 COMMENT '点赞数',
  `comment_count` int NULL DEFAULT 0 COMMENT '评论数',
  `collect_count` int NULL DEFAULT 0 COMMENT '收藏数',
  `share_count` int NULL DEFAULT 0 COMMENT '转发数',
  `status` tinyint(1) NULL DEFAULT 0 COMMENT '状态：0正常 1删除',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (`hole_id`) USING BTREE,
  INDEX `idx_tag_id`(`tag_id` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 37 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '树洞表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of treehole
-- ----------------------------
INSERT INTO `treehole` VALUES (1, 2, '', 1, '今天很开心，因为解决了网页显示问题', 0, 1, 9, 2, 1, 0, '2026-05-22 11:28:56');
INSERT INTO `treehole` VALUES (2, 1, '', 2, '今天很不爽，好多页面是有问题', 0, 1, 0, 1, 0, 0, '2026-05-22 14:00:39');
INSERT INTO `treehole` VALUES (3, 1, '', 4, '好烦，快写不完了，啊啊啊啊', 0, 0, 0, 1, 0, 0, '2026-05-22 14:01:11');
INSERT INTO `treehole` VALUES (4, 1, '', 1, '连续熬了三个通宵的项目终于通过了！导师在组会上夸了我三次，这种被认可的感觉真的太好了。想到刚进实验室时的迷茫，现在的我真的成长了很多。今晚一定要好好犒劳自己一顿~', 0, 0, 0, 0, 0, 0, '2026-05-22 14:05:04');
INSERT INTO `treehole` VALUES (5, 1, '', 1, '今天在图书馆竟然遇到了高中最好的朋友！三年没见，她还是一眼认出了我。我们坐在楼梯间聊了两个多小时，从过去的糗事聊到现在的规划。有些人啊，即使很久不联系，一见面还是那么亲切。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:05:17');
INSERT INTO `treehole` VALUES (6, 1, '', 1, '食堂阿姨今天给我多打了一勺红烧肉，还笑着说\"看你瘦的，多吃点\"。陌生人的善意真的很治愈，一整天心情都是好的。这世界对我不薄啊。', 0, 1, 0, 1, 0, 0, '2026-05-22 14:05:30');
INSERT INTO `treehole` VALUES (7, 1, '', 1, '科三科四一把过！终于拿到驾照了！！！想起暑假被教练骂哭的日子，现在觉得都值了。已经在规划第一次自驾游了，自由的感觉真好~', 0, 0, 0, 0, 0, 0, '2026-05-22 14:05:41');
INSERT INTO `treehole` VALUES (8, 1, '', 1, '室友偷偷记住了我随口说想看的书，今天生日送给了我。她说观察了我好久才发现我喜欢这个作者。有人用心对待你的感觉，比收到礼物本身更让人开心。', 0, 1, 0, 1, 0, 0, '2026-05-22 14:05:52');
INSERT INTO `treehole` VALUES (9, 1, '', 1, '在选修课上发现旁边的同学和我喜欢同一个小众乐队！我们激动得差点在课堂上叫出来，加了微信后发现歌单重合度80%。这种感觉就像在茫茫人海中找到了平行世界的自己。', 0, 0, 0, 1, 0, 0, '2026-05-22 14:06:03');
INSERT INTO `treehole` VALUES (10, 1, '', 3, '四年的室友今天搬走了，宿舍突然空了一半。看着对面空荡荡的床位，想起无数个深夜卧谈、考试前互相打气、生病时帮忙带饭的日子。我们都说以后常联系，但大家都心知肚明，有些人一分别就是一辈子。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:06:15');
INSERT INTO `treehole` VALUES (11, 1, '', 3, '考研成绩出来了，差2分过线。这一年的早起晚睡，这一年的咖啡和褪黑素，这一年的焦虑和自我怀疑，最后换来一个不上不下的分数。不知道接下来该怎么办，感觉所有的努力都白费了。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:06:26');
INSERT INTO `treehole` VALUES (12, 1, '', 3, '在一起两年的人说分手就分手了。他说\"不合适\"，三个字就把所有回忆都否定了。今天路过我们一起吃过的那家麻辣烫，眼泪突然就掉下来了。原来有些人的离开，是没有任何理由的。', 0, 1, 0, 1, 0, 0, '2026-05-22 14:06:35');
INSERT INTO `treehole` VALUES (13, 1, '', 3, '妈妈打电话来说家里的桂花开了，问我什么时候回去。挂了电话才反应过来，上次回家已经是春节了。在学校受了委屈，第一个想到的还是妈妈做的红烧肉。长大以后，故乡只剩冬夏，再无春秋。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:06:45');
INSERT INTO `treehole` VALUES (14, 1, '', 3, '陪伴我十年的狗狗走了。小时候我哭它会舔我的眼泪，我写作业它趴在脚边，我回家它永远第一个冲出来迎接。现在进门再也听不到它的叫声了。以后再也没有一个小生命，用全部的爱来等我了。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:06:55');
INSERT INTO `treehole` VALUES (15, 1, '', 3, '小组作业我做了80%的工作，最后因为PPT排版的问题被老师批评，组员们都在群里甩锅给我。明明熬夜改到凌晨三点的是我，最后背锅的也是我。有时候善良真的没有用，只会让人得寸进尺。', 0, 0, 0, 1, 0, 0, '2026-05-22 14:07:06');
INSERT INTO `treehole` VALUES (16, 1, '', 2, '外卖又被偷了！这个月第三次了！到底是谁这么缺德，连十几块钱的外卖都偷？商家不容易，骑手不容易，我一个穷学生也不容易，凭什么让我为你的无耻买单？强烈建议学校装监控！', 0, 0, 0, 0, 0, 0, '2026-05-22 14:07:19');
INSERT INTO `treehole` VALUES (17, 1, '', 2, '小组作业真的有人在划水！群里发消息永远不回，deadline前一天说\"我不会\"，让她做最简单的部分还做错了。最后全组人熬夜帮她擦屁股。大学能不能取消小组作业啊，真的带不动。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:07:29');
INSERT INTO `treehole` VALUES (18, 1, '', 2, '一大早就来图书馆，结果发现一排座位都被一本书或者一个水杯占了，等到十点都没人来。自己来学习的人没座位，占座的人不知道在宿舍睡到几点。真的无语。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:07:39');
INSERT INTO `treehole` VALUES (19, 1, '', 2, '老师说论文写3000字就行，结果有人写了10000字，还做了附录和数据分析。直接在群里凡尔赛说\"不小心写多了\"。你写多就写多，能不能别在群里说？搞得老师以为3000字太少，下次标准又提高了。', 0, 0, 0, 0, 0, 0, '2026-05-22 14:07:52');
INSERT INTO `treehole` VALUES (20, 0, '', 2, '有人在背后造谣说我和那个男生在一起了，传到后来变成\"我追他被拒绝\"。我连那个男生的名字都不知道！这些人是没有自己的生活吗？靠编造别人的八卦来获取存在感？', 1, 0, 0, 0, 0, 0, '2026-05-22 14:08:04');
INSERT INTO `treehole` VALUES (21, 0, '', 2, '室友半夜打游戏开语音，说了好多次都不改。今天凌晨三点被吵醒，直接起来把路由器关了。她还生气了，说我不尊重她。到底是谁先不尊重谁的啊？', 1, 1, 0, 1, 0, 0, '2026-05-22 14:08:14');
INSERT INTO `treehole` VALUES (22, 0, '', 4, '大三了，身边的人都开始准备考研或找实习了。只有我还不知道自己要干嘛。感觉每天都在被时间推着走，却没有方向。害怕选错了路，更害怕连选择的机会都没有。', 1, 1, 0, 1, 0, 0, '2026-05-22 14:08:24');
INSERT INTO `treehole` VALUES (23, 0, '', 4, '社团聚餐又找借口推掉了。20个人的局，我一个人都不熟，坐在那里吃饭都紧张到胃疼。不是不想社交，是真的不知道该说什么。每次强撑着笑容，回来要emo好久。', 1, 1, 0, 1, 0, 0, '2026-05-22 14:08:36');
INSERT INTO `treehole` VALUES (24, 0, '', 4, '刷了一小时朋友圈，每个人都过得那么好、照片那么好看。再看看自己的身材和长相，真的越来越不自信了。知道不应该比较，但就是控制不住自己。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:08:47');
INSERT INTO `treehole` VALUES (25, 0, '', 4, '爸爸打电话来问生活费够不够，我说够了。其实卡里只剩200块了，但不好意思再开口。下个月还要交资料费，暑假的房租也要提前交。大学真的好烧钱，不想再给家里添负担了。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:08:56');
INSERT INTO `treehole` VALUES (26, 0, '', 4, '明天要交的作业现在还没动，但是就是不想写。刷手机刷到眼睛疼，但还是不愿意去打开文档。越拖越焦虑，越焦虑越拖。我知道这样不好，但就是控制不住。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:09:07');
INSERT INTO `treehole` VALUES (27, 0, '', 4, '00后都开始工作了，我还是个学生。感觉自己落后了同龄人一大截。担心自己毕业以后比不过那些年轻有活力的人。时间过得这么快，我好像还站在原地。', 1, 0, 0, 1, 1, 0, '2026-05-22 14:09:25');
INSERT INTO `treehole` VALUES (28, 0, '', 5, '周末一个人在宿舍，泡了一杯茶，看了一下午的闲书。窗外有鸟叫，阳光正好。没有作业的催促，没有社交的压力，就这样安安静静地和自己待着。真好。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:09:37');
INSERT INTO `treehole` VALUES (29, 0, '', 5, '傍晚绕着操场走了五圈，耳机里放着喜欢的歌。看着天边的晚霞从橘色变成紫色，看着跑步的人一个个经过。什么都不想，只是感受风吹在脸上的感觉。原来快乐可以这么简单。', 1, 0, 0, 1, 0, 0, '2026-05-22 14:09:46');
INSERT INTO `treehole` VALUES (30, 0, '', 5, '今天花了一上午收拾宿舍，把不穿的衣服捐了，把乱糟糟的书桌整理得井井有条。打扫的过程也是清理内心的过程。看着干净的房间，心情也变得清爽了。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:09:57');
INSERT INTO `treehole` VALUES (31, 0, '', 5, '今天给一年后的自己写了一封信。写了对现在的困惑，也写了对未来的期待。写完觉得踏实了很多，好像和自己达成了和解。一年后的今天拆开，不知道会是怎样的心情。', 1, 0, 0, 0, 0, 0, '2026-05-22 14:10:06');
INSERT INTO `treehole` VALUES (32, 0, '', 5, '晚上九点，校园里的人渐渐少了。路灯把我的影子拉得很长，路过琴房还能听到有人在练琴。每个亮着的窗户里，都有人在为自己的梦想努力着。我只是校园里平凡的一个，但也是独一无二的那一个。', 1, 0, 0, 1, 0, 0, '2026-05-22 14:10:16');
INSERT INTO `treehole` VALUES (33, 0, '', 5, '突然意识到，虽然生活有很多不如意，但我有健康的身体、爱我的家人、三两知己好友、还有机会在大学里学习。这些看似普通的东西，其实是最珍贵的。感恩现在拥有的一切，也期待未来会更好。', 1, 1, 6, 1, 0, 0, '2026-05-22 14:10:25');
INSERT INTO `treehole` VALUES (34, 0, '', 1, '今天挺搞笑的，嘿嘿~~~', 1, 0, 0, 0, 0, 0, '2026-05-22 23:43:35');
INSERT INTO `treehole` VALUES (35, 2, '你哈偶啊', 1, '嘻嘻，今天非常开心，你今天开心吗', 0, 1, 0, 1, 0, 0, '2026-05-23 01:37:27');
INSERT INTO `treehole` VALUES (36, 1, '你好', 1, '等等；我凑个字数；嘻嘻嘻嘻', 0, 0, 0, 0, 0, 0, '2026-05-24 15:52:40');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `user_id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户唯一标识',
  `phone` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '手机号，登录账号',
  `password` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '加密后的密码',
  `nickname` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '树洞用户' COMMENT '用户昵称',
  `avatar` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT '/images/default-avatar.png' COMMENT '头像图片URL',
  `level` int NULL DEFAULT 1 COMMENT '等级，从1开始',
  `exp` int NULL DEFAULT 0 COMMENT '经验值',
  `status` tinyint(1) NULL DEFAULT 0 COMMENT '状态：0正常 1禁用',
  `role` tinyint(1) NULL DEFAULT 0 COMMENT '角色：0用户 1管理员',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `last_login_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最后登录时间',
  PRIMARY KEY (`user_id`) USING BTREE,
  UNIQUE INDEX `uk_phone`(`phone` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (1, '19512344321', 'e10adc3949ba59abbe56e057f20f883e', '树洞用户52231000', '/images/default-avatar.png', 3, 285, 0, 0, '2026-05-21 22:04:07', '2026-05-24 15:20:12');
INSERT INTO `user` VALUES (2, '19581703387', 'e10adc3949ba59abbe56e057f20f883e', '树洞用户68341000', '/images/default-avatar.png', 3, 0, 0, 0, '2026-05-21 22:43:56', '2026-05-23 16:06:22');
INSERT INTO `user` VALUES (3, '13800000000', '0192023a7bbd73250516f069df18b500', '系统管理员', '/images/default-avatar.png', 2, 19, 0, 1, '2026-05-23 04:29:17', '2026-05-23 16:46:42');

-- ----------------------------
-- Table structure for user_collect
-- ----------------------------
DROP TABLE IF EXISTS `user_collect`;
CREATE TABLE `user_collect`  (
  `collect_id` bigint NOT NULL AUTO_INCREMENT COMMENT '收藏记录唯一标识',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `collect_type` tinyint(1) NOT NULL COMMENT '收藏类型：1树洞 2歌单',
  `target_id` bigint NOT NULL COMMENT '对象ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`collect_id`) USING BTREE,
  UNIQUE INDEX `uk_user_collect`(`user_id` ASC, `collect_type` ASC, `target_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户收藏表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_collect
-- ----------------------------
INSERT INTO `user_collect` VALUES (1, 2, 1, 1, '2026-05-22 11:29:18');
INSERT INTO `user_collect` VALUES (2, 1, 1, 1, '2026-05-22 12:32:59');
INSERT INTO `user_collect` VALUES (3, 1, 1, 2, '2026-05-22 14:01:20');
INSERT INTO `user_collect` VALUES (4, 1, 1, 3, '2026-05-22 14:01:27');
INSERT INTO `user_collect` VALUES (5, 1, 1, 33, '2026-05-22 14:10:32');
INSERT INTO `user_collect` VALUES (6, 1, 1, 32, '2026-05-22 14:10:39');
INSERT INTO `user_collect` VALUES (7, 1, 1, 29, '2026-05-22 14:10:44');
INSERT INTO `user_collect` VALUES (8, 1, 1, 23, '2026-05-22 14:10:51');
INSERT INTO `user_collect` VALUES (9, 1, 1, 22, '2026-05-22 14:10:57');
INSERT INTO `user_collect` VALUES (10, 1, 1, 21, '2026-05-22 14:11:05');
INSERT INTO `user_collect` VALUES (11, 1, 1, 27, '2026-05-22 14:48:14');
INSERT INTO `user_collect` VALUES (12, 1, 1, 9, '2026-05-22 14:48:30');
INSERT INTO `user_collect` VALUES (13, 2, 1, 35, '2026-05-23 01:37:39');
INSERT INTO `user_collect` VALUES (14, 2, 1, 6, '2026-05-23 02:47:18');
INSERT INTO `user_collect` VALUES (15, 2, 1, 12, '2026-05-23 02:47:25');
INSERT INTO `user_collect` VALUES (16, 2, 1, 8, '2026-05-23 02:47:36');
INSERT INTO `user_collect` VALUES (17, 2, 1, 15, '2026-05-23 02:47:45');
INSERT INTO `user_collect` VALUES (18, 1, 2, 3, '2026-05-24 15:31:09');
INSERT INTO `user_collect` VALUES (19, 1, 2, 2, '2026-05-24 15:31:23');
INSERT INTO `user_collect` VALUES (20, 1, 2, 1, '2026-05-24 15:31:30');
INSERT INTO `user_collect` VALUES (21, 1, 2, 5, '2026-05-24 15:35:21');
INSERT INTO `user_collect` VALUES (22, 1, 2, 6, '2026-05-24 15:35:28');
INSERT INTO `user_collect` VALUES (23, 1, 2, 4, '2026-05-24 15:35:36');
INSERT INTO `user_collect` VALUES (24, 1, 2, 7, '2026-05-24 15:38:32');

-- ----------------------------
-- Table structure for user_like
-- ----------------------------
DROP TABLE IF EXISTS `user_like`;
CREATE TABLE `user_like`  (
  `like_id` bigint NOT NULL AUTO_INCREMENT COMMENT '点赞记录唯一标识',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `target_type` tinyint(1) NOT NULL COMMENT '点赞对象：1树洞 2树洞评论 3歌单 4歌单评论',
  `target_id` bigint NOT NULL COMMENT '对象ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '点赞时间',
  PRIMARY KEY (`like_id`) USING BTREE,
  UNIQUE INDEX `uk_user_target`(`user_id` ASC, `target_type` ASC, `target_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户点赞记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_like
-- ----------------------------
INSERT INTO `user_like` VALUES (1, 2, 1, 1, '2026-05-22 11:29:15');
INSERT INTO `user_like` VALUES (2, 1, 1, 2, '2026-05-22 14:01:17');
INSERT INTO `user_like` VALUES (3, 1, 1, 23, '2026-05-22 14:10:49');
INSERT INTO `user_like` VALUES (4, 1, 1, 22, '2026-05-22 14:10:56');
INSERT INTO `user_like` VALUES (5, 1, 1, 21, '2026-05-22 14:11:03');
INSERT INTO `user_like` VALUES (6, 2, 1, 35, '2026-05-23 01:37:38');
INSERT INTO `user_like` VALUES (7, 2, 1, 33, '2026-05-23 02:22:06');
INSERT INTO `user_like` VALUES (8, 2, 1, 6, '2026-05-23 02:47:19');
INSERT INTO `user_like` VALUES (9, 2, 1, 12, '2026-05-23 02:47:26');
INSERT INTO `user_like` VALUES (10, 2, 1, 8, '2026-05-23 02:47:36');

SET FOREIGN_KEY_CHECKS = 1;

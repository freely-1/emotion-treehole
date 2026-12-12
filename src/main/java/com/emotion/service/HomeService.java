package com.emotion.service;
/* B任务：首页聚合业务逻辑 - 修改版，返回9条数据 */
import com.emotion.entity.*;
import com.emotion.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class HomeService {

    @Autowired
    private TreeholeMapper treeholeMapper;

    @Autowired
    private PlaylistMapper playlistMapper;

    @Autowired
    private EmotionTagMapper emotionTagMapper;

    public Map<String, Object> getHomeData() {
        Map<String, Object> data = new HashMap<>();

        // 最新树洞（前9条，按时间排序）
        List<Treehole> latestTreeholes = treeholeMapper.selectAll(1, 0, 9);
        // 处理匿名
        for (Treehole t : latestTreeholes) {
            if (t.getIsAnonymous() == 1) {
                t.setUserName("匿名用户");
            }
        }
        data.put("latestTreeholes", latestTreeholes);

        // 热门树洞（前9条，按点赞排序）
        List<Treehole> hotTreeholes = treeholeMapper.selectAll(2, 0, 9);
        for (Treehole t : hotTreeholes) {
            if (t.getIsAnonymous() == 1) {
                t.setUserName("匿名用户");
            }
        }
        data.put("hotTreeholes", hotTreeholes);

        // 最新歌单（前9条）
        List<Playlist> latestPlaylists = playlistMapper.selectAll(0, 9);
        data.put("latestPlaylists", latestPlaylists);

        // 情绪标签
        List<EmotionTag> tags = emotionTagMapper.selectAll();
        data.put("tags", tags);

        return data;
    }
}
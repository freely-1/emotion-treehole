package com.emotion.service;
/* A任务：树洞业务逻辑 */
import com.emotion.entity.*;
import com.emotion.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class TreeholeService {

    @Autowired
    private TreeholeMapper treeholeMapper;

    @Autowired
    private HoleCommentMapper holeCommentMapper;

    @Autowired
    private PlaylistCommentMapper playlistCommentMapper;

    @Autowired
    private UserLikeMapper userLikeMapper;

    @Autowired
    private UserCollectMapper userCollectMapper;

    @Autowired
    private EmotionTagMapper emotionTagMapper;

    public Long publish(Long userId, String title, Integer tagId, String content, Integer isAnonymous) {
        if (title == null || title.trim().isEmpty()) {
            throw new RuntimeException("请输入标题");
        }
        if (title.trim().length() > 20) {
            throw new RuntimeException("标题最多20字");
        }
        if (content.length() < 10) {
            throw new RuntimeException("内容至少10字");
        }
        if (content.length() > 500) {
            throw new RuntimeException("内容最多500字");
        }

        Treehole treehole = new Treehole();
        treehole.setUserId(isAnonymous == 1 ? 0L : userId);
        treehole.setTitle(title.trim());
        treehole.setTagId(tagId);
        treehole.setContent(content);
        treehole.setIsAnonymous(isAnonymous);

        treeholeMapper.insert(treehole);
        return treehole.getHoleId();
    }

    public Map<String, Object> getList(Integer tagId, Integer sortType, Integer page, Integer pageSize, Long currentUserId) {
        int offset = (page - 1) * pageSize;
        List<Treehole> list;

        if (tagId != null && tagId > 0) {
            list = treeholeMapper.selectByTagId(tagId, sortType, offset, pageSize);
        } else {
            list = treeholeMapper.selectAll(sortType, offset, pageSize);
        }

        for (Treehole t : list) {
            if (t.getIsAnonymous() == 1) {
                t.setUserName("匿名用户");
            }
            if (currentUserId != null) {
                t.setLiked(userLikeMapper.exists(currentUserId, 1, t.getHoleId()) > 0);
                t.setCollected(userCollectMapper.exists(currentUserId, 1, t.getHoleId()) > 0);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("page", page);
        result.put("pageSize", pageSize);
        return result;
    }

    public Map<String, Object> getDetail(Long holeId, Long currentUserId) {
        Treehole treehole = treeholeMapper.selectById(holeId);
        if (treehole == null) {
            throw new RuntimeException("树洞不存在");
        }

        if (treehole.getIsAnonymous() == 1) {
            treehole.setUserName("匿名用户");
        }

        if (currentUserId != null) {
            treehole.setLiked(userLikeMapper.exists(currentUserId, 1, holeId) > 0);
            treehole.setCollected(userCollectMapper.exists(currentUserId, 1, holeId) > 0);
        }

        List<HoleComment> comments = holeCommentMapper.selectByHoleId(holeId, "new");
        for (HoleComment c : comments) {
            if (currentUserId != null) {
                c.setLiked(userLikeMapper.exists(currentUserId, 2, c.getCommentId()) > 0);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("treehole", treehole);
        result.put("comments", comments);
        return result;
    }

    @Transactional
    public String like(Long userId, Long holeId) {
        int exists = userLikeMapper.exists(userId, 1, holeId);
        if (exists > 0) {
            userLikeMapper.delete(userId, 1, holeId);
            treeholeMapper.updateLikeCount(holeId, -1);
            return "取消点赞";
        } else {
            UserLike like = new UserLike();
            like.setUserId(userId);
            like.setTargetType(1);
            like.setTargetId(holeId);
            userLikeMapper.insert(like);
            treeholeMapper.updateLikeCount(holeId, 1);
            return "点赞成功";
        }
    }

    @Transactional
    public String collect(Long userId, Long holeId) {
        int exists = userCollectMapper.exists(userId, 1, holeId);
        if (exists > 0) {
            userCollectMapper.delete(userId, 1, holeId);
            treeholeMapper.updateCollectCount(holeId, -1);
            return "取消收藏";
        } else {
            UserCollect collect = new UserCollect();
            collect.setUserId(userId);
            collect.setCollectType(1);
            collect.setTargetId(holeId);
            userCollectMapper.insert(collect);
            treeholeMapper.updateCollectCount(holeId, 1);
            return "收藏成功";
        }
    }

    public String share(Long holeId) {
        treeholeMapper.updateShareCount(holeId, 1);
        return "http://localhost:8080/square?holeId=" + holeId;
    }

    public Long comment(Long userId, Long holeId, String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("评论不能为空");
        }
        if (content.length() > 300) {
            throw new RuntimeException("评论最多300字");
        }

        HoleComment comment = new HoleComment();
        comment.setHoleId(holeId);
        comment.setUserId(userId);
        comment.setContent(content);

        holeCommentMapper.insert(comment);
        treeholeMapper.updateCommentCount(holeId, 1);

        return comment.getCommentId();
    }

    public List<Treehole> getUserTreeholes(Long userId) {
        return treeholeMapper.selectByUserId(userId, 0, 100);
    }

    public List<Map<String, Object>> getUserComments(Long userId) {
        List<Map<String, Object>> result = new ArrayList<>();

        // 树洞评论
        List<HoleComment> holeComments = holeCommentMapper.selectByUserId(userId);
        if (holeComments != null) {
            for (HoleComment c : holeComments) {
                Map<String, Object> map = new HashMap<>();
                map.put("holeId", c.getHoleId());
                map.put("content", c.getContent());
                map.put("createTime", c.getCreateTime());
                map.put("likeCount", c.getLikeCount());
                result.add(map);
            }
        }

        // 歌单评论
        List<PlaylistComment> playlistComments = playlistCommentMapper.selectByUserId(userId);
        if (playlistComments != null) {
            for (PlaylistComment c : playlistComments) {
                Map<String, Object> map = new HashMap<>();
                map.put("playlistId", c.getPlaylistId());
                map.put("content", c.getContent());
                map.put("createTime", c.getCreateTime());
                map.put("likeCount", c.getLikeCount());
                result.add(map);
            }
        }

        // 按时间倒序
        result.sort((a, b) -> {
            java.time.LocalDateTime ta = (java.time.LocalDateTime) a.get("createTime");
            java.time.LocalDateTime tb = (java.time.LocalDateTime) b.get("createTime");
            if (ta == null) return 1;
            if (tb == null) return -1;
            return tb.compareTo(ta);
        });

        return result;
    }

    public List<EmotionTag> getAllTags() {
        return emotionTagMapper.selectAll();
    }
}
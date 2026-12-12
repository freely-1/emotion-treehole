package com.emotion.service;
/* B任务：歌单业务逻辑 */
import com.emotion.entity.*;
import com.emotion.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PlaylistService {

    @Autowired
    private PlaylistMapper playlistMapper;

    @Autowired
    private SongMapper songMapper;

    @Autowired
    private PlaylistCommentMapper playlistCommentMapper;

    @Autowired
    private UserLikeMapper userLikeMapper;

    @Autowired
    private UserCollectMapper userCollectMapper;

    @Autowired
    private MonthlyCollectMapper monthlyCollectMapper;

    @Transactional
    public Long upload(Long userId, String title, Integer tagId, String platform, String coverImg, List<Map<String, String>> songs) {
        if (title.length() < 2 || title.length() > 50) {
            throw new RuntimeException("歌单名称2-50字");
        }
        if (songs == null || songs.isEmpty()) {
            throw new RuntimeException("至少添加一首歌曲");
        }

        Playlist playlist = new Playlist();
        playlist.setUserId(userId);
        playlist.setTitle(title);
        playlist.setTagId(tagId);
        playlist.setPlatform(platform);
        playlist.setCoverImg(coverImg != null ? coverImg : "/images/default-cover.png");

        playlistMapper.insert(playlist);

        for (int i = 0; i < songs.size(); i++) {
            Map<String, String> songData = songs.get(i);
            Song song = new Song();
            song.setPlaylistId(playlist.getPlaylistId());
            song.setSongName(songData.get("songName"));
            song.setSinger(songData.get("singer"));
            song.setSortOrder(i + 1);
            songMapper.insert(song);
        }

        return playlist.getPlaylistId();
    }

    public Map<String, Object> getList(Integer tagId, Integer page, Integer pageSize) {
        int offset = (page - 1) * pageSize;
        List<Playlist> list;

        if (tagId != null && tagId > 0) {
            list = playlistMapper.selectByTagId(tagId, offset, pageSize);
        } else {
            list = playlistMapper.selectAll(offset, pageSize);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("page", page);
        return result;
    }

    public Map<String, Object> getDetail(Long playlistId) {
        Playlist playlist = playlistMapper.selectById(playlistId);
        if (playlist == null) {
            throw new RuntimeException("歌单不存在");
        }

        List<Song> songs = songMapper.selectByPlaylistId(playlistId);
        List<PlaylistComment> comments = playlistCommentMapper.selectByPlaylistId(playlistId);

        Map<String, Object> result = new HashMap<>();
        result.put("playlist", playlist);
        result.put("songs", songs);
        result.put("comments", comments);
        return result;
    }

    @Transactional
    public String like(Long userId, Long playlistId) {
        int exists = userLikeMapper.exists(userId, 3, playlistId);
        if (exists > 0) {
            userLikeMapper.delete(userId, 3, playlistId);
            playlistMapper.updateLikeCount(playlistId, -1);
            return "取消点赞";
        } else {
            UserLike like = new UserLike();
            like.setUserId(userId);
            like.setTargetType(3);
            like.setTargetId(playlistId);
            userLikeMapper.insert(like);
            playlistMapper.updateLikeCount(playlistId, 1);
            return "点赞成功";
        }
    }

    @Transactional
    public String collect(Long userId, Long playlistId) {
        int exists = userCollectMapper.exists(userId, 2, playlistId);
        if (exists > 0) {
            userCollectMapper.delete(userId, 2, playlistId);
            playlistMapper.updateCollectCount(playlistId, -1);
            updateMonthlyCollect(playlistId, -1);
            return "取消收藏";
        } else {
            UserCollect collect = new UserCollect();
            collect.setUserId(userId);
            collect.setCollectType(2);
            collect.setTargetId(playlistId);
            userCollectMapper.insert(collect);
            playlistMapper.updateCollectCount(playlistId, 1);
            updateMonthlyCollect(playlistId, 1);
            return "收藏成功";
        }
    }

    private void updateMonthlyCollect(Long playlistId, int delta) {
        String month = java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM"));
        MonthlyCollect mc = monthlyCollectMapper.selectByPlaylistAndMonth(playlistId, month);
        int count = (mc != null ? mc.getCollectCount() : 0) + delta;
        monthlyCollectMapper.insertOrUpdate(playlistId, month, Math.max(0, count));
    }

    public Long comment(Long userId, Long playlistId, String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("评论不能为空");
        }

        PlaylistComment comment = new PlaylistComment();
        comment.setPlaylistId(playlistId);
        comment.setUserId(userId);
        comment.setContent(content);

        playlistCommentMapper.insert(comment);
        playlistMapper.updateCommentCount(playlistId, 1);

        return comment.getCommentId();
    }

    public Playlist getTopPlaylist() {
        String month = java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM"));
        List<Playlist> topList = playlistMapper.selectTopByMonth(month);
        return topList.isEmpty() ? null : topList.get(0);
    }
}
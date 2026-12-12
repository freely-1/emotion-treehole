package com.emotion.controller;

import com.emotion.dto.Result;
import com.emotion.entity.Song;
import com.emotion.mapper.PlaylistMapper;
import com.emotion.mapper.SongMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/music")
public class MusicController {

    @Autowired
    private PlaylistMapper playlistMapper;

    @Autowired
    private SongMapper songMapper;

    @Autowired
    private StringRedisTemplate stringRedisTemplate;

    // 获取热门歌单（前100）
    @GetMapping("/hot/playlists")
    public Result hotPlaylists() {
        List<com.emotion.entity.Playlist> playlists = playlistMapper.selectAll(0, 100);
        List<Map<String, Object>> result = new ArrayList<>();
        if (playlists != null) {
            for (com.emotion.entity.Playlist p : playlists) {
                String countKey = "playlist:search:" + p.getPlaylistId();
                String countStr = stringRedisTemplate.opsForValue().get(countKey);
                int searchCount = countStr != null ? Integer.parseInt(countStr) : 0;

                Map<String, Object> map = new HashMap<>();
                map.put("playlistId", p.getPlaylistId());
                map.put("title", p.getTitle());
                map.put("userName", p.getUserName());
                map.put("platform", p.getPlatform());
                map.put("searchCount", searchCount);
                map.put("likeCount", p.getLikeCount());
                map.put("collectCount", p.getCollectCount());
                result.add(map);
            }
        }

        result.sort((a, b) -> ((Integer) b.get("searchCount")).compareTo((Integer) a.get("searchCount")));
        return Result.success(result);
    }

    // 获取热门歌曲（前100，按所属歌单热度排序）
    @GetMapping("/hot/songs")
    public Result hotSongs() {
        List<com.emotion.entity.Playlist> playlists = playlistMapper.selectAll(0, 100);
        List<Map<String, Object>> result = new ArrayList<>();
        if (playlists != null) {
            for (com.emotion.entity.Playlist p : playlists) {
                List<Song> songs = songMapper.selectByPlaylistId(p.getPlaylistId());
                if (songs != null) {
                    for (Song s : songs) {
                        Map<String, Object> map = new HashMap<>();
                        map.put("songName", s.getSongName());
                        map.put("singer", s.getSinger());
                        map.put("playlistId", p.getPlaylistId());
                        map.put("playlistTitle", p.getTitle());
                        map.put("hotScore", p.getLikeCount() + p.getCollectCount() + p.getCommentCount());
                        result.add(map);
                    }
                }
            }
        }
        result.sort((a, b) -> ((Integer) b.get("hotScore")).compareTo((Integer) a.get("hotScore")));
        return Result.success(result);
    }

    // 获取歌单下的所有歌曲
    @GetMapping("/playlist/{playlistId}/songs")
    public Result playlistSongs(@PathVariable Long playlistId) {
        List<Song> songs = songMapper.selectByPlaylistId(playlistId);
        com.emotion.entity.Playlist playlist = playlistMapper.selectById(playlistId);
        Map<String, Object> result = new HashMap<>();
        result.put("playlist", playlist);
        result.put("songs", songs);
        return Result.success(result);
    }

    // 搜索歌曲和歌单
    @GetMapping("/search")
    public Result search(@RequestParam String keyword) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> playlists = new ArrayList<>();
        List<Map<String, Object>> songs = new ArrayList<>();

        List<com.emotion.entity.Playlist> allPlaylists = playlistMapper.selectAll(0, 200);
        if (allPlaylists != null) {
            for (com.emotion.entity.Playlist p : allPlaylists) {
                // 搜歌单名
                if (p.getTitle().contains(keyword) || (p.getUserName() != null && p.getUserName().contains(keyword))) {
                    String countKey = "playlist:search:" + p.getPlaylistId();
                    stringRedisTemplate.opsForValue().increment(countKey);

                    Map<String, Object> map = new HashMap<>();
                    map.put("playlistId", p.getPlaylistId());
                    map.put("title", p.getTitle());
                    map.put("userName", p.getUserName());
                    map.put("platform", p.getPlatform());
                    map.put("likeCount", p.getLikeCount());
                    playlists.add(map);
                }

                // 搜歌曲名
                List<Song> songList = songMapper.selectByPlaylistId(p.getPlaylistId());
                if (songList != null) {
                    for (Song s : songList) {
                        if (s.getSongName().contains(keyword) || s.getSinger().contains(keyword)) {
                            Map<String, Object> map = new HashMap<>();
                            map.put("songName", s.getSongName());
                            map.put("singer", s.getSinger());
                            map.put("playlistId", p.getPlaylistId());
                            map.put("playlistTitle", p.getTitle());
                            songs.add(map);
                        }
                    }
                }
            }
        }

        result.put("playlists", playlists);
        result.put("songs", songs);
        return Result.success(result);
    }
}
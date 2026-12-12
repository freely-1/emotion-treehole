package com.emotion.service;
/* B任务：管理后台业务逻辑 */
import com.emotion.entity.*;
import com.emotion.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AdminService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private TreeholeMapper treeholeMapper;

    @Autowired
    private PlaylistMapper playlistMapper;

    @Autowired
    private EmotionTagMapper emotionTagMapper;

    @Autowired
    private RepairCardMapper repairCardMapper;

    public boolean login(String username, String password) {
        return "admin".equals(username) && "admin123".equals(password);
    }

    // ========== 数据概览 ==========
    public Map<String, Object> getDashboard() {
        Map<String, Object> data = new HashMap<>();
        List<User> allUsers = userMapper.selectAll();
        data.put("userCount", allUsers != null ? allUsers.size() : 0);
        List<Treehole> allTreeholes = treeholeMapper.selectAll(1, 0, 10000);
        data.put("treeholeCount", allTreeholes != null ? allTreeholes.size() : 0);
        List<Playlist> allPlaylists = playlistMapper.selectAllForAdmin();
        data.put("playlistCount", allPlaylists != null ? allPlaylists.size() : 0);
        int totalComments = 0;
        if (allTreeholes != null) for (Treehole t : allTreeholes) totalComments += (t.getCommentCount() != null ? t.getCommentCount() : 0);
        if (allPlaylists != null) for (Playlist p : allPlaylists) totalComments += (p.getCommentCount() != null ? p.getCommentCount() : 0);
        data.put("commentCount", totalComments);
        return data;
    }

    // ========== 图表 ==========
    public Map<String, Object> getUserMonthlyGrowth() {
        List<User> list = userMapper.selectAll();
        Map<String, Integer> m = new LinkedHashMap<>();
        LocalDate n = LocalDate.now();
        DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy-MM");
        for (int i = 11; i >= 0; i--) m.put(n.minusMonths(i).format(f), 0);
        if (list != null) for (User u : list) if (u.getCreateTime() != null) { String k = u.getCreateTime().toLocalDate().format(f); if (m.containsKey(k)) m.put(k, m.get(k) + 1); }
        Map<String, Object> r = new HashMap<>(); r.put("labels", new ArrayList<>(m.keySet())); r.put("values", new ArrayList<>(m.values())); r.put("chartTitle", "用户每月注册量"); return r;
    }

    public Map<String, Object> getTreeholeDailyGrowth() {
        List<Treehole> list = treeholeMapper.selectAll(1, 0, 10000);
        Map<String, Integer> m = new LinkedHashMap<>();
        LocalDate n = LocalDate.now();
        DateTimeFormatter f = DateTimeFormatter.ofPattern("MM-dd");
        for (int i = 29; i >= 0; i--) m.put(n.minusDays(i).format(f), 0);
        if (list != null) for (Treehole t : list) if (t.getCreateTime() != null) { String k = t.getCreateTime().toLocalDate().format(f); if (m.containsKey(k)) m.put(k, m.get(k) + 1); }
        Map<String, Object> r = new HashMap<>(); r.put("labels", new ArrayList<>(m.keySet())); r.put("values", new ArrayList<>(m.values())); r.put("chartTitle", "树洞每日发布量"); return r;
    }

    public Map<String, Object> getPlaylistMonthlyGrowth() {
        List<Playlist> list = playlistMapper.selectAllForAdmin();
        Map<String, Integer> m = new LinkedHashMap<>();
        LocalDate n = LocalDate.now();
        DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy-MM");
        for (int i = 11; i >= 0; i--) m.put(n.minusMonths(i).format(f), 0);
        if (list != null) for (Playlist p : list) if (p.getCreateTime() != null) { String k = p.getCreateTime().toLocalDate().format(f); if (m.containsKey(k)) m.put(k, m.get(k) + 1); }
        Map<String, Object> r = new HashMap<>(); r.put("labels", new ArrayList<>(m.keySet())); r.put("values", new ArrayList<>(m.values())); r.put("chartTitle", "歌单每月上传量"); return r;
    }

    public Map<String, Object> getCommentDailyGrowth() {
        List<Treehole> tl = treeholeMapper.selectAll(1, 0, 10000);
        List<Playlist> pl = playlistMapper.selectAllForAdmin();
        Map<String, Integer> m = new LinkedHashMap<>();
        LocalDate n = LocalDate.now();
        DateTimeFormatter f = DateTimeFormatter.ofPattern("MM-dd");
        for (int i = 29; i >= 0; i--) m.put(n.minusDays(i).format(f), 0);
        if (tl != null) for (Treehole t : tl) if (t.getCreateTime() != null && t.getCommentCount() != null && t.getCommentCount() > 0) { String k = t.getCreateTime().toLocalDate().format(f); if (m.containsKey(k)) m.put(k, m.get(k) + t.getCommentCount()); }
        if (pl != null) for (Playlist p : pl) if (p.getCreateTime() != null && p.getCommentCount() != null && p.getCommentCount() > 0) { String k = p.getCreateTime().toLocalDate().format(f); if (m.containsKey(k)) m.put(k, m.get(k) + p.getCommentCount()); }
        Map<String, Object> r = new HashMap<>(); r.put("labels", new ArrayList<>(m.keySet())); r.put("values", new ArrayList<>(m.values())); r.put("chartTitle", "评论每日增长量"); return r;
    }

    // ========== 用户管理 ==========
    public List<User> getAllUsers() { return userMapper.selectAll(); }
    public void disableUser(Long userId) { userMapper.updateStatus(userId, 1); }
    public void enableUser(Long userId) { userMapper.updateStatus(userId, 0); }
    public void setUserRole(Long userId, Integer role) { userMapper.updateRole(userId, role); }

    // ========== 员工账户 ==========
    public List<User> getAllAdminUsers() { return userMapper.selectByRole(1); }
    public void addAdminUser(String phone, String password, String nickname) {
        User exist = userMapper.selectByPhone(phone);
        if (exist != null) { if (exist.getRole() == 1) throw new RuntimeException("该用户已是管理员"); userMapper.updateRole(exist.getUserId(), 1); return; }
        User u = new User(); u.setPhone(phone); u.setPassword(DigestUtils.md5DigestAsHex(password.getBytes())); u.setNickname(nickname != null && !nickname.isEmpty() ? nickname : "管理员"); u.setAvatar("/images/default-avatar.png"); u.setLevel(1); u.setExp(0); u.setStatus(0); u.setRole(1);
        userMapper.insert(u);
        RepairCard c = new RepairCard(); c.setUserId(u.getUserId()); c.setCardCount(0); repairCardMapper.insert(c);
    }
    public void removeAdminUser(Long userId) { User u = userMapper.selectById(userId); if (u == null) throw new RuntimeException("用户不存在"); if (u.getRole() != 1) throw new RuntimeException("该用户不是管理员"); userMapper.updateRole(userId, 0); }
    public void deleteUser(Long userId) { userMapper.deleteById(userId); }

    // ========== 其他 ==========
    public List<Treehole> getAllTreeholes() { return treeholeMapper.selectAll(1, 0, 10000); }
    public List<Playlist> getAllPlaylists() { return playlistMapper.selectAllForAdmin(); }
    public List<EmotionTag> getAllTags() { return emotionTagMapper.selectAll(); }
    public void addTag(String tagName, String color) {}
    public void deleteTag(Integer tagId) {}
    public void deleteTreehole(Long holeId) {}
    public void deletePlaylist(Long playlistId) { playlistMapper.updateStatus(playlistId, 1); }
}
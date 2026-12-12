package com.emotion.service;
/* A任务：用户业务逻辑 */
import com.emotion.entity.RepairCard;
import com.emotion.entity.User;
import com.emotion.mapper.RepairCardMapper;
import com.emotion.mapper.UserMapper;
import com.emotion.utils.JwtUtil;
import com.emotion.utils.RedisUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.util.Random;

@Service
public class UserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private RepairCardMapper repairCardMapper;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RedisUtil redisUtil;

    public Long register(String phone, String password, String nickname) {
        // 校验手机号
        if (!phone.matches("^1[3-9]\\d{9}$")) {
            throw new RuntimeException("手机号格式错误");
        }

        // 检查是否已注册
        User existUser = userMapper.selectByPhone(phone);
        if (existUser != null) {
            throw new RuntimeException("手机号已注册");
        }

        // 创建用户
        User user = new User();
        user.setPhone(phone);
        user.setPassword(DigestUtils.md5DigestAsHex(password.getBytes()));
        user.setNickname(nickname != null && !nickname.isEmpty() ? nickname : "树洞用户" + new Random().nextInt(9000) + 1000);
        user.setAvatar("/images/default-avatar.png");
        user.setLevel(1);
        user.setExp(0);
        user.setStatus(0);
        user.setRole(0);

        userMapper.insert(user);

        // 初始化补签卡
        RepairCard card = new RepairCard();
        card.setUserId(user.getUserId());
        card.setCardCount(0);
        repairCardMapper.insert(card);

        return user.getUserId();
    }

    public String loginByPassword(String phone, String password) {
        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        if (user.getStatus() == 1) {
            throw new RuntimeException("账号已被禁用");
        }

        String md5Password = DigestUtils.md5DigestAsHex(password.getBytes());
        if (!md5Password.equals(user.getPassword())) {
            throw new RuntimeException("密码错误");
        }

        // 生成token
        String token = jwtUtil.generateToken(user.getUserId());
        redisUtil.set("token:" + token, String.valueOf(user.getUserId()), 7 * 24 * 60);

        // 更新登录时间
        userMapper.updateLastLoginTime(user.getUserId());

        return token;
    }

    public String loginByCode(String phone, String code) {
        if (!"123456".equals(code)) {
            throw new RuntimeException("验证码错误");
        }

        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            // 自动注册
            register(phone, "123456", "树洞用户");
            user = userMapper.selectByPhone(phone);
        }

        String token = jwtUtil.generateToken(user.getUserId());
        redisUtil.set("token:" + token, String.valueOf(user.getUserId()), 7 * 24 * 60);
        userMapper.updateLastLoginTime(user.getUserId());

        return token;
    }

    public User getUserInfo(Long userId) {
        return userMapper.selectById(userId);
    }

    public void addExp(Long userId, Integer minutes) {
        User user = userMapper.selectById(userId);
        int newExp = user.getExp() + minutes;
        int level = user.getLevel();
        int expNeeded = level * 100;

        while (newExp >= expNeeded) {
            newExp -= expNeeded;
            level++;
            expNeeded = level * 100;
        }

        userMapper.updateExp(userId, newExp, level);
    }
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User user = userMapper.selectById(userId);
        String oldMd5 = DigestUtils.md5DigestAsHex(oldPassword.getBytes());
        if (!oldMd5.equals(user.getPassword())) {
            throw new RuntimeException("原密码错误");
        }
        String newMd5 = DigestUtils.md5DigestAsHex(newPassword.getBytes());
        userMapper.updatePassword(userId, newMd5);
    }
}


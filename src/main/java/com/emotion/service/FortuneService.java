package com.emotion.service;
/* A任务：卜运业务逻辑 */
import com.emotion.entity.CheckIn;
import com.emotion.entity.RepairCard;
import com.emotion.mapper.CheckInMapper;
import com.emotion.mapper.RepairCardMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class FortuneService {

    @Autowired
    private CheckInMapper checkInMapper;

    @Autowired
    private RepairCardMapper repairCardMapper;

    private static final String[] FORTUNE_SHANG_SHANG = {
            "鸿运当头，万事顺遂", "吉星高照，心想事成", "春风得意，喜气洋洋", "福星高照，好运连连", "天随人愿，诸事大吉"
    };
    private static final String[] FORTUNE_SHANG = {
            "时来运转，渐入佳境", "柳暗花明，峰回路转", "苦尽甘来，否极泰来", "顺风顺水，稳步前行", "贵人相助，逢凶化吉"
    };
    private static final String[] FORTUNE_ZHONG = {
            "平淡是真，知足常乐", "稳中求进，不急不躁", "守得云开，见月明", "细水长流，来日方长", "平常心看待，万事皆安"
    };
    private static final String[] FORTUNE_XIA = {
            "小有波折，谨慎行事", "逆水行舟，不进则退", "暂时的阴霾，终会散去"
    };
    private static final String[] FORTUNE_XIA_XIA = {
            "风雨兼程，砥砺前行", "低谷只是暂时的，坚持就是胜利"
    };

    public Map<String, Object> drawFortune(Long userId) {
        String today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);

        CheckIn existCheck = checkInMapper.selectByUserAndDate(userId, today);
        if (existCheck != null) {
            throw new RuntimeException("今日已签到");
        }

        Random random = new Random();
        int num = random.nextInt(100) + 1;

        int fortuneType;
        String[] fortuneArray;

        if (num <= 10) {
            fortuneType = 1;
            fortuneArray = FORTUNE_SHANG_SHANG;
        } else if (num <= 30) {
            fortuneType = 2;
            fortuneArray = FORTUNE_SHANG;
        } else if (num <= 70) {
            fortuneType = 3;
            fortuneArray = FORTUNE_ZHONG;
        } else if (num <= 88) {
            fortuneType = 4;
            fortuneArray = FORTUNE_XIA;
        } else {
            fortuneType = 5;
            fortuneArray = FORTUNE_XIA_XIA;
        }

        String fortuneText = fortuneArray[random.nextInt(fortuneArray.length)];

        Map<String, Object> result = new HashMap<>();
        result.put("fortuneType", fortuneType);
        result.put("fortuneText", fortuneText);
        return result;
    }

    public void confirmCheckIn(Long userId, String emotionTag, Integer fortuneType, String fortuneText) {
        String today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);

        CheckIn checkIn = new CheckIn();
        checkIn.setUserId(userId);
        checkIn.setCheckDate(LocalDate.now());
        checkIn.setFortuneType(fortuneType);
        checkIn.setFortuneText(fortuneText);
        checkIn.setEmotionTag(emotionTag);
        checkIn.setIsRepair(0);

        checkInMapper.insert(checkIn);

        // 检查连续签到
        int consecutiveDays = getConsecutiveDays(userId);
        if (consecutiveDays >= 7) {
            RepairCard card = repairCardMapper.selectByUserId(userId);
            if (card != null && card.getCardCount() < 2) {
                repairCardMapper.updateCount(userId, 1);
            }
        }
    }

    private int getConsecutiveDays(Long userId) {
        int days = 0;
        LocalDate date = LocalDate.now();

        while (true) {
            String dateStr = date.format(DateTimeFormatter.ISO_LOCAL_DATE);
            CheckIn checkIn = checkInMapper.selectByUserAndDate(userId, dateStr);
            if (checkIn != null) {
                days++;
                date = date.minusDays(1);
            } else {
                break;
            }
        }
        return days;
    }

    public List<Map<String, Object>> getCalendar(Long userId, String month) {
        List<CheckIn> checkIns = checkInMapper.selectByUserAndMonth(userId, month);
        List<Map<String, Object>> calendar = new ArrayList<>();

        // 获取当月天数
        String[] parts = month.split("-");
        int year = Integer.parseInt(parts[0]);
        int monthNum = Integer.parseInt(parts[1]);
        int daysInMonth = LocalDate.of(year, monthNum, 1).lengthOfMonth();

        for (int day = 1; day <= daysInMonth; day++) {
            LocalDate date = LocalDate.of(year, monthNum, day);
            String dateStr = date.format(DateTimeFormatter.ISO_LOCAL_DATE);

            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", dateStr);
            dayData.put("day", day);
            dayData.put("isChecked", false);
            dayData.put("isRepair", false);
            dayData.put("fortuneText", "");

            for (CheckIn checkIn : checkIns) {
                if (checkIn.getCheckDate().equals(date)) {
                    dayData.put("isChecked", true);
                    dayData.put("isRepair", checkIn.getIsRepair() == 1);
                    dayData.put("fortuneText", checkIn.getFortuneText());
                    dayData.put("emotionTag", checkIn.getEmotionTag());
                    break;
                }
            }

            calendar.add(dayData);
        }

        return calendar;
    }

    public void repairCheckIn(Long userId, String date) {
        RepairCard card = repairCardMapper.selectByUserId(userId);
        if (card == null || card.getCardCount() <= 0) {
            throw new RuntimeException("没有补签卡了");
        }

        repairCardMapper.updateCount(userId, -1);

        CheckIn checkIn = new CheckIn();
        checkIn.setUserId(userId);
        checkIn.setCheckDate(LocalDate.parse(date));
        checkIn.setIsRepair(1);

        checkInMapper.insert(checkIn);
    }

    public int getRepairCardCount(Long userId) {
        RepairCard card = repairCardMapper.selectByUserId(userId);
        return card != null ? card.getCardCount() : 0;
    }
}
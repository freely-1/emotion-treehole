// A任务：卜运交互逻辑
var currentYear, currentMonth;
var selectedFortuneType = null;
var selectedFortuneText = null;
var selectedEmotionTag = null;

document.addEventListener('DOMContentLoaded', function() {
    var now = new Date();
    currentYear = now.getFullYear();
    currentMonth = now.getMonth() + 1;
    loadCalendar();
    checkTodayCheckIn();

    // 绑定抽签桶点击事件
    var bucket = document.getElementById('drawBucketSimple');
    if (bucket) {
        bucket.addEventListener('click', function(e) {
            e.stopPropagation();
            drawFortuneSimple();
        });
    }
});

function loadCalendar() {
    var monthStr = currentYear + '-' + String(currentMonth).padStart(2, '0');
    document.getElementById('monthTitle').textContent = currentYear + '年' + currentMonth + '月';

    if (!getToken()) {
        document.getElementById('calendarGrid').innerHTML = '<p>请先登录</p>';
        return;
    }

    request('/api/fortune/calendar?month=' + monthStr, 'GET', null, function(res) {
        if (res.code === 200) {
            renderCalendar(res.data);
        }
    });

    // 获取补签卡数量
    request('/api/fortune/card', 'GET', null, function(res) {
        if (res.code === 200) {
            document.getElementById('cardCount').textContent = res.data;
        }
    });
}

function renderCalendar(data) {
    var grid = document.getElementById('calendarGrid');
    var html = '';
    var today = new Date();
    var todayDate = today.getDate();
    var todayMonth = today.getMonth() + 1;
    var todayYear = today.getFullYear();

    // 获取当月第一天是星期几（用于修复1日显示问题）
    var firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();

    // 获取当月总天数
    var daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

    // 先填充空白格子（当月1日之前的日期）
    for (var i = 0; i < firstDayOfMonth; i++) {
        html += '<div class="calendar-cell empty-cell"></div>';
    }

    // 填充当月日期
    for (var day = 1; day <= daysInMonth; day++) {
        var isToday = (todayYear === currentYear && todayMonth === currentMonth && todayDate === day);

        // 查找对应的签到数据
        var dayData = data.find(function(d) {
            var dDate = new Date(d.date);
            return dDate.getFullYear() === currentYear &&
                dDate.getMonth() + 1 === currentMonth &&
                dDate.getDate() === day;
        });

        var isChecked = dayData ? dayData.isChecked : false;
        var isRepair = dayData ? dayData.isRepair : false;
        var fortuneText = dayData ? dayData.fortuneText : '';
        var emotionTag = dayData ? dayData.emotionTag : '';

        // 判断是否为过去的日期（今天及今天之前）
        var cellDate = new Date(currentYear, currentMonth - 1, day);
        var isPastDate = cellDate <= today;

        // 使用 CSS 类名
        var cellClass = 'calendar-cell';
        if (isChecked && isRepair) {
            cellClass += ' repaired';
        } else if (isChecked) {
            cellClass += ' checked';
        } else {
            cellClass += ' unchecked';
        }
        if (isToday) {
            cellClass += ' today';
        }
        if (isPastDate && !isChecked) {
            cellClass += ' past-unchecked';
        }

        var title = '';
        if (isChecked) {
            title = (fortuneText || '') + (emotionTag ? ' · ' + emotionTag : '');
        } else if (isPastDate) {
            // 过去的未签到日期显示提示
            title = '忘记签到了 >_<';
        } else {
            // 未来的日期不显示任何提示（设为空字符串）
            title = '';
        }

        // 是否需要补签按钮
        var showRepairBtn = isPastDate && !isChecked;

        html += '<div class="' + cellClass + '" title="' + title + '" data-date="' +
            currentYear + '-' + String(currentMonth).padStart(2, '0') + '-' + String(day).padStart(2, '0') + '">' +
            '<span class="calendar-day">' + day + '</span>' +
            (isRepair ? '<span class="calendar-badge">补</span>' : '') +
            (showRepairBtn ? '<button class="repair-btn" onclick="event.stopPropagation(); handleRepairClick(this)">补签</button>' : '') +
            '</div>';
    }

    grid.innerHTML = html;
}

// 补签点击处理函数
function handleRepairClick(btn) {
    if (!getToken()) {
        showLoginModal();
        return;
    }

    var cell = btn.closest('.calendar-cell');
    var date = cell.getAttribute('data-date');

    // 先获取补签卡数量
    request('/api/fortune/card', 'GET', null, function(res) {
        if (res.code === 200) {
            var cardCount = res.data;
            if (cardCount <= 0) {
                alert('没有补签卡了！连续签到7天可以获得补签卡~');
                return;
            }
            // 有补签卡，执行补签
            repairCheckIn(date, btn);
        }
    });
}

// 补签函数
function repairCheckIn(date, btn) {
    request('/api/fortune/repair', 'POST', {date: date}, function(res) {
        if (res.code === 200) {
            alert('补签成功！');
            loadCalendar();  // 刷新日历
        } else {
            alert(res.msg);
        }
    });
}

function checkTodayCheckIn() {
    var today = new Date();
    var todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

    var monthStr = currentYear + '-' + String(currentMonth).padStart(2, '0');
    if (!getToken()) return;

    request('/api/fortune/calendar?month=' + monthStr, 'GET', null, function(res) {
        if (res.code === 200) {
            var todayData = res.data.find(function(d) { return d.date === todayStr; });
            if (todayData && !todayData.isChecked) {
                showDrawModal();
            }
        }
    });
}

function prevMonth() {
    currentMonth--;
    if (currentMonth < 1) { currentMonth = 12; currentYear--; }
    loadCalendar();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 12) { currentMonth = 1; currentYear++; }
    loadCalendar();
}

// ========== 简化版抽签桶交互 ==========
var currentFortuneTypeSimple = null;
var currentFortuneTextSimple = null;
var currentSelectedEmotionSimple = null;

function showDrawModalSimple() {
    // 获取所有需要的元素
    var bucketContainer = document.getElementById('drawBucketSimple');
    var fortuneResult = document.getElementById('fortuneResultSimple');
    var modal = document.getElementById('drawModal');
    var emotionSpans = document.querySelectorAll('#fortuneEmotionSelectSimple span');

    // 检查关键元素是否存在
    if (!bucketContainer) {
        console.error('drawBucketSimple 不存在');
        return;
    }
    if (!fortuneResult) {
        console.error('fortuneResultSimple 不存在');
        return;
    }
    if (!modal) {
        console.error('drawModal 不存在');
        return;
    }

    // 执行操作
    bucketContainer.style.display = 'block';
    bucketContainer.classList.remove('shaking');
    fortuneResult.style.display = 'none';

    if (emotionSpans && emotionSpans.length > 0) {
        emotionSpans.forEach(function(span) {
            span.classList.remove('selected');
        });
    }

    currentSelectedEmotionSimple = null;
    currentFortuneTypeSimple = null;
    currentFortuneTextSimple = null;

    modal.style.display = 'flex';
}

function closeDrawModalSimple() {
    var modal = document.getElementById('drawModal');
    if (modal) modal.style.display = 'none';
}

function drawFortuneSimple() {
    console.log('drawFortuneSimple 被调用了');
    if (!getToken()) {
        showLoginModal();
        return;
    }

    var bucketContainer = document.getElementById('drawBucketSimple');

    bucketContainer.classList.add('shaking');

    setTimeout(function() {
        bucketContainer.classList.remove('shaking');

        request('/api/fortune/draw', 'POST', {}, function(res) {
            if (res.code === 200) {
                currentFortuneTypeSimple = res.data.fortuneType;
                currentFortuneTextSimple = res.data.fortuneText;

                var fortuneNames = ['', '上上签', '上签', '中签', '下签', '下下签'];
                var fortuneColors = ['', '#d42e12', '#e89c1f', '#6b8e23', '#999', '#666'];

                var titleEl = document.getElementById('fortuneTypeSimple');
                titleEl.textContent = fortuneNames[res.data.fortuneType];
                titleEl.style.color = fortuneColors[res.data.fortuneType];
                document.getElementById('fortuneTextSimple').textContent = res.data.fortuneText;

                bucketContainer.style.display = 'none';
                document.getElementById('fortuneResultSimple').style.display = 'block';
            } else {
                alert(res.msg);
                closeDrawModalSimple();
            }
        });
    }, 1200);
}

function confirmFortuneSimple() {
    if (!currentSelectedEmotionSimple) {
        alert('请选择今日情绪标签');
        return;
    }

    request('/api/fortune/confirm', 'POST', {
        emotionTag: currentSelectedEmotionSimple,
        fortuneType: currentFortuneTypeSimple,
        fortuneText: currentFortuneTextSimple
    }, function(res) {
        if (res.code === 200) {
            var fortuneName = currentFortuneTypeSimple === 1 ? '上上签' :
                currentFortuneTypeSimple === 2 ? '上签' :
                    currentFortuneTypeSimple === 3 ? '中签' :
                        currentFortuneTypeSimple === 4 ? '下签' : '下下签';
            alert('签到成功！获得 ' + fortuneName);
            closeDrawModalSimple();
            if (typeof loadCalendar === 'function') loadCalendar();
        } else {
            alert(res.msg);
        }
    });
}

// 情绪标签选择
document.addEventListener('DOMContentLoaded', function() {
    var emotionContainer = document.getElementById('fortuneEmotionSelectSimple');
    if (emotionContainer) {
        emotionContainer.addEventListener('click', function(e) {
            var span = e.target.closest('span');
            if (span && span.dataset.tag) {
                document.querySelectorAll('#fortuneEmotionSelectSimple span').forEach(function(el) {
                    el.classList.remove('selected');
                });
                span.classList.add('selected');
                currentSelectedEmotionSimple = span.dataset.tag;
            }
        });
    }
});

function showDrawModal() {
    // 延迟执行，等待DOM渲染完成
    setTimeout(function() {
        var bucketContainer = document.getElementById('drawBucketSimple');
        var fortuneResult = document.getElementById('fortuneResultSimple');
        var modal = document.getElementById('drawModal');

        // 如果元素还不存在，继续等待
        if (!bucketContainer || !fortuneResult || !modal) {
            console.log('元素未就绪，再次尝试...');
            showDrawModal();  // 递归重试
            return;
        }

        // 元素存在，执行显示
        showDrawModalSimple();
    }, 50);
}

function closeDrawModal() {
    closeDrawModalSimple();
}
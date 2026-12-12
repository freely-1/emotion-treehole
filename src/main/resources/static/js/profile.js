// A任务：个人中心交互逻辑

// ==================== 带用户ID的localStorage操作 ====================
function userStorage(key, value) {
    var userId = window._currentUserId || 'default';
    var fullKey = 'user_' + userId + '_' + key;
    if (value === undefined) { return localStorage.getItem(fullKey); }
    else { localStorage.setItem(fullKey, value); }
}

function userStorageJSON(key, value) {
    if (value === undefined) { var data = userStorage(key); return data ? JSON.parse(data) : null; }
    else { userStorage(key, JSON.stringify(value)); }
}

// ==================== 全局状态 ====================
var currentSection = 'treeholes';
var currentFilter = 'all';
var currentSlide = 0;
var selectedSystemAvatar = null;
var cropImageData = null;
var cropScale = 1;
var cropTranslateX = 0;
var cropTranslateY = 0;
var isDragging = false;
var dragStartX = 0;
var dragStartY = 0;
var userTags = userStorageJSON('userTags') || ['乐观', '音乐爱好者', '树洞常住'];

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    if (!getToken()) { window.location.href = '/'; return; }

    loadUserProfile();
    loadEmotionTags();
    loadSystemAvatars();
    loadMessages();
    initCarousel();
    initCropImage();
    renderUserTags();

    var avatarContainer = document.getElementById('avatarContainer');
    var avatarOptionsPanel = document.getElementById('avatarOptionsPanel');
    if (avatarContainer && avatarOptionsPanel) {
        avatarContainer.addEventListener('click', function(e) { e.stopPropagation(); avatarOptionsPanel.classList.toggle('expanded'); });
    }

    var topLeftCard = document.querySelector('.top-left-card');
    if (topLeftCard) {
        topLeftCard.addEventListener('click', function(e) {
            if (!e.target.closest('#avatarContainer') && avatarOptionsPanel) { avatarOptionsPanel.classList.remove('expanded'); }
        });
    }

    // 检查是否从收藏跳转过来的
    var gotoCollects = sessionStorage.getItem('gotoCollects');
    if (gotoCollects) {
        sessionStorage.removeItem('gotoCollects');
        var collectsNav = document.querySelector('[data-section="collects"]');
        if (collectsNav) {
            toggleNavSection(collectsNav);
            selectNavSection(collectsNav, 'collects');
            setTimeout(function() {
                var filter = gotoCollects === 'playlist' ? 'playlist' : 'treehole';
                loadCollectsContent(document.getElementById('contentArea'), filter);
                var targetNav = document.querySelector('#nav-collects [data-filter="' + filter + '"]');
                if (targetNav) {
                    document.querySelectorAll('#nav-collects .nav-sub-item').forEach(function(el) { el.classList.remove('active'); });
                    targetNav.classList.add('active');
                }
            }, 300);
        }
    } else {
        var defaultNav = document.querySelector('[data-section="treeholes"]');
        if (defaultNav) { toggleNavSection(defaultNav); selectNavSection(defaultNav, 'treeholes'); }
    }

    var msgContent = document.getElementById('msgContent');
    if (msgContent) { msgContent.addEventListener('input', function() { document.getElementById('msgCharCount').textContent = this.value.length; }); }
});

// ==================== 获取本地日期字符串（yyyy-MM-dd） ====================
function getLocalDateStr() {
    var now = new Date();
    var year = now.getFullYear();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

// ==================== 用户信息加载 ====================
function loadUserProfile() {
    request('/api/user/profile', 'GET', null, function(res) {
        if (res.code === 200 && res.data) {
            var user = res.data;
            window._currentUserId = user.userId;

            var savedAvatar = userStorage('userAvatar');
            if (savedAvatar) { document.getElementById('profileAvatar').src = savedAvatar; }
            else if (user.avatar) { document.getElementById('profileAvatar').src = user.avatar; }

            var nickname = userStorage('userNickname') || user.nickname || '树洞用户';
            var nicknameEl = document.getElementById('profileNickname');
            nicknameEl.textContent = nickname;
            nicknameEl.title = nickname;

            var levelNames = ['', '树洞新人', '初级倾听者', '中级树洞', '高级树洞', '资深树洞', '树洞守护者', '树洞大师'];
            var levelName = levelNames[Math.min(user.level || 1, 7)] || '树洞传奇';
            document.getElementById('profileLevel').textContent = 'Lv.' + (user.level || 1) + ' ' + levelName;

            if (user.createTime) { document.getElementById('profileRegTime').textContent = user.createTime.substring(0, 10) + ' 加入'; }

            var expNeeded = (user.level || 1) * 100;
            var expPercent = Math.min(((user.exp || 0) / expNeeded) * 100, 100);
            document.getElementById('expBarFill').style.width = expPercent + '%';

            var totalMinutes = user.exp || 0;
            var days = Math.floor(totalMinutes / 1440);
            var hours = Math.floor((totalMinutes % 1440) / 60);
            var minutes = totalMinutes % 60;
            var timeStr = '';
            if (days > 0) timeStr += days + ' 天 ';
            if (hours > 0) timeStr += hours + ' 小时 ';
            timeStr += minutes + ' 分钟';
            if (!timeStr) timeStr = '0分钟';

            var tooltipEl = document.getElementById('expTooltip');
            var onlineEl = document.getElementById('onlineMinutes');
            if (tooltipEl) { tooltipEl.innerHTML = '<span class="tooltip-label">在线时长</span><span class="tooltip-value">' + timeStr + '</span>'; }
            if (onlineEl) { onlineEl.textContent = timeStr; }

            var savedBg = localStorage.getItem('profileBackground');
            if (savedBg) { var bgImg = document.querySelector('.bg-image'); if (bgImg) { bgImg.src = savedBg; bgImg.style.display = 'block'; } }
        }
    });
}

// ==================== 情绪标签加载 ====================
var emotionTags = [];
function loadEmotionTags() {
    request('/api/emotionTag/list', 'GET', null, function(res) {
        if (res.code === 200 && res.data) {
            emotionTags = res.data;
            var treeholeNav = document.getElementById('nav-treeholes');
            if (treeholeNav) {
                var html = '<div class="nav-sub-item active" data-filter="all" data-section="treeholes" onclick="selectNavFilter(this, \'treeholes\')">全部树洞</div>';
                emotionTags.forEach(function(tag) {
                    html += '<div class="nav-sub-item" data-filter="' + tag.tagId + '" data-section="treeholes" onclick="selectNavFilter(this, \'treeholes\')">' + getEmotionEmoji(tag.tagName) + ' ' + tag.tagName + '</div>';
                });
                treeholeNav.innerHTML = html;
            }
            var playlistNav = document.getElementById('nav-playlists');
            if (playlistNav) {
                var html = '<div class="nav-sub-item active" data-filter="all" data-section="playlists" onclick="selectNavFilter(this, \'playlists\')">全部歌单</div>';
                emotionTags.forEach(function(tag) {
                    html += '<div class="nav-sub-item" data-filter="' + tag.tagId + '" data-section="playlists" onclick="selectNavFilter(this, \'playlists\')">' + getEmotionEmoji(tag.tagName) + ' ' + tag.tagName + '</div>';
                });
                playlistNav.innerHTML = html;
            }
        }
    });
}

function getEmotionEmoji(tagName) {
    var map = {'开心':'😊','愤怒':'😠','悲伤':'😢','焦虑':'😰','平静':'😌'};
    return map[tagName] || '📝';
}

// ==================== 导航交互 ====================
function toggleNavSection(element) {
    var subItems = element.nextElementSibling;
    if (subItems && subItems.classList.contains('nav-sub-items')) {
        var isExpanded = subItems.classList.contains('expanded');
        document.querySelectorAll('.nav-sub-items.expanded').forEach(function(el) { if (el !== subItems) { el.classList.remove('expanded'); el.previousElementSibling.classList.remove('expanded'); } });
        if (!isExpanded) { subItems.classList.add('expanded'); element.classList.add('expanded'); }
        else { subItems.classList.remove('expanded'); element.classList.remove('expanded'); }
    }
}

function selectNavSection(element, section) {
    currentSection = section;
    currentFilter = 'all';
    if (section === 'collects') { currentFilter = 'treehole'; }
    document.querySelectorAll('.nav-main-item').forEach(function(el) { el.classList.remove('active-section'); });
    element.classList.add('active-section');
    loadSectionContent(section, currentFilter);
}

function selectNavFilter(element, section) {
    currentSection = section;
    currentFilter = element.dataset.filter;
    var parent = element.parentElement;
    if (parent) { parent.querySelectorAll('.nav-sub-item').forEach(function(el) { el.classList.remove('active'); }); }
    element.classList.add('active');
    loadSectionContent(section, currentFilter);
}

// ==================== 内容区加载 ====================
function loadSectionContent(section, filter) {
    var contentArea = document.getElementById('contentArea');
    switch(section) {
        case 'treeholes': loadTreeholesContent(contentArea, filter); break;
        case 'collects': loadCollectsContent(contentArea, filter); break;
        case 'comments': loadCommentsContent(contentArea, filter); break;
        case 'playlists': loadPlaylistsContent(contentArea, filter); break;
        case 'fortune': loadFortuneContent(contentArea); break;
        case 'editInfo': loadEditInfoContent(contentArea); break;
        default: contentArea.innerHTML = '<div class="content-placeholder"><p>👈 请从左侧导航选择查看内容</p></div>';
    }
}

function loadTreeholesContent(container, filter) {
    request('/api/user/treeholes', 'GET', null, function(res) {
        var html = '<div class="content-section"><h3>我的树洞</h3>';
        if (res.code === 200 && res.data && res.data.length > 0) {
            var data = res.data;
            if (filter !== 'all') { data = data.filter(function(item) { return item.tagId == filter; }); }
            if (emotionTags.length > 0) {
                html += '<div class="filter-tags"><span class="filter-tag ' + (filter === 'all' ? 'active' : '') + '" onclick="currentFilter=\'all\';loadSectionContent(\'treeholes\',\'all\')">全部</span>';
                emotionTags.forEach(function(tag) { html += '<span class="filter-tag ' + (filter == tag.tagId ? 'active' : '') + '" onclick="currentFilter=\'' + tag.tagId + '\';loadSectionContent(\'treeholes\',\'' + tag.tagId + '\')">' + getEmotionEmoji(tag.tagName) + ' ' + tag.tagName + '</span>'; });
                html += '</div>';
            }
            if (data.length > 0) {
                data.forEach(function(item) {
                    var tagName = item.tagName || '未知';
                    var tagColor = item.tagColor || '#FFD700';
                    var content = item.content || '';
                    var shortContent = content.length > 100 ? content.substring(0, 100) + '...' : content;
                    html += '<div class="content-card" data-holeid="' + item.holeId + '" style="cursor:pointer;"><div class="card-header"><span class="card-time">' + formatDate(item.createTime) + '</span><span class="card-tag" style="background:' + tagColor + '">' + tagName + '</span></div><div class="card-body">' + shortContent + '</div><div class="card-footer"><span>❤️ ' + (item.likeCount || 0) + '</span><span>💬 ' + (item.commentCount || 0) + '</span></div></div>';
                });
            } else { html += '<div class="empty-state"><span>🌳</span><p>该分类下还没有树洞记录</p></div>'; }
        } else { html += '<div class="empty-state"><span>🌳</span><p>这里还没有记录哦，去树洞倾诉一下吧~</p></div>'; }
        html += '</div>';

        container.innerHTML = html;

        setTimeout(function() { renderEditTags(); }, 100);

        var bioTextarea = document.getElementById('editBio');
        if (bioTextarea) {
            bioTextarea.addEventListener('input', function() {
                document.getElementById('editBioCharCount').textContent = this.value.length;
            });
        }

    });
}

function loadCollectsContent(container, filter) {
    var html = '<div class="content-section"><h3>我的收藏</h3>';
    html += '<div class="filter-tags"><span class="filter-tag ' + (filter === 'treehole' ? 'active' : '') + '" onclick="loadCollectsContent(document.getElementById(\'contentArea\'),\'treehole\')">文案</span><span class="filter-tag ' + (filter === 'playlist' ? 'active' : '') + '" onclick="loadCollectsContent(document.getElementById(\'contentArea\'),\'playlist\')">歌单</span></div>';
    var type = (filter === 'playlist') ? 2 : 1;
    request('/api/collect/list?type=' + type, 'GET', null, function(res) {
        if (res.code === 200 && res.data && res.data.length > 0) {
            var items = res.data;
            var loaded = 0;
            items.forEach(function(item) {
                if (type === 1) {
                    request('/api/treehole/detail/' + item.targetId, 'GET', null, function(detailRes) {
                        loaded++;
                        if (detailRes.code === 200 && detailRes.data && detailRes.data.treehole) {
                            var th = detailRes.data.treehole;
                            var content = (th.content || '').length > 60 ? th.content.substring(0, 60) + '...' : th.content;
                            html += '<div class="content-card" data-holeid="' + item.targetId + '" style="cursor:pointer;"><div class="card-header"><span class="card-time">收藏于 ' + formatDate(item.createTime) + '</span><span class="card-tag" style="background:' + (th.tagColor || '#FFD700') + '">' + (th.tagName || '树洞') + '</span></div><div class="card-body">' + content + '</div><div class="card-footer"><span>❤️ ' + (th.likeCount || 0) + '</span><span>💬 ' + (th.commentCount || 0) + '</span></div></div>';
                        }
                        if (loaded === items.length) { container.innerHTML = html + '</div>'; }
                    });
                } else {
                    request('/api/playlist/detail/' + item.targetId, 'GET', null, function(detailRes) {
                        loaded++;
                        if (detailRes.code === 200 && detailRes.data && detailRes.data.playlist) {
                            var pl = detailRes.data.playlist;
                            html += '<div class="content-card" data-playlistid="' + item.targetId + '" style="cursor:pointer;"><div class="card-header"><span class="card-time">收藏于 ' + formatDate(item.createTime) + '</span><span class="card-tag" style="background:' + (pl.tagColor || '#FFD700') + '">🎵 ' + (pl.title || '歌单') + '</span></div><div class="card-footer"><span>❤️ ' + (pl.likeCount || 0) + '</span><span>平台：' + (pl.platform || '未知') + '</span></div></div>';
                        }
                        if (loaded === items.length) { container.innerHTML = html + '</div>'; }
                    });
                }
            });
        } else { html += '<div class="empty-state"><span>⭐</span><p>还没有收藏哦</p></div>'; html += '</div>'; container.innerHTML = html; }
    });
}

function loadCommentsContent(container, filter) {
    var html = '<div class="content-section"><h3>我的评论</h3>';
    request('/api/user/comments', 'GET', null, function(res) {
        if (res.code === 200 && res.data && res.data.length > 0) {
            res.data.forEach(function(item) {
                var typeLabel = item.holeId ? '树洞评论' : '歌单评论';
                var typeColor = item.holeId ? '#4a90d9' : '#f39c12';
                var clickAttr = '';
                if (item.holeId) {
                    clickAttr = 'data-holeid="' + item.holeId + '" style="cursor:pointer;"';
                } else if (item.playlistId) {
                    clickAttr = 'data-playlistid="' + item.playlistId + '" style="cursor:pointer;"';
                }
                html += '<div class="content-card" ' + clickAttr + '><div class="card-header"><span class="card-time">' + formatDate(item.createTime) + '</span><span class="card-tag" style="background:' + typeColor + ';">' + typeLabel + '</span></div><div class="card-body">' + (item.content || '') + '</div></div>';
            });
        } else { html += '<div class="empty-state"><span>💬</span><p>还没有评论哦</p></div>'; }
        html += '</div>';
        container.innerHTML = html;
    });
}

function loadPlaylistsContent(container, filter) {
    var html = '<div class="content-section"><h3>我的歌单</h3>';
    if (emotionTags.length > 0) {
        html += '<div class="filter-tags"><span class="filter-tag ' + (filter === 'all' ? 'active' : '') + '" onclick="currentFilter=\'all\';loadSectionContent(\'playlists\',\'all\')">全部</span>';
        emotionTags.forEach(function(tag) { html += '<span class="filter-tag ' + (filter == tag.tagId ? 'active' : '') + '" onclick="currentFilter=\'' + tag.tagId + '\';loadSectionContent(\'playlists\',\'' + tag.tagId + '\')">' + getEmotionEmoji(tag.tagName) + ' ' + tag.tagName + '</span>'; });
        html += '</div>';
    }
    html += '<div class="playlist-grid-content">';
    request('/api/playlist/list?page=1&pageSize=20', 'GET', null, function(res) {
        if (res.code === 200 && res.data && res.data.list && res.data.list.length > 0) {
            res.data.list.forEach(function(item) {
                html += '<div class="playlist-card" onclick="openPlaylistDetailInProfile(' + item.playlistId + ')"><img src="' + (item.coverImg || '/images/default-cover.png') + '" alt="' + item.title + '" onerror="this.src=\'/images/default-cover.png\'"><div class="playlist-info"><div class="playlist-name">' + item.title + '</div><div class="playlist-meta">' + (item.likeCount || 0) + ' ❤️ · ' + formatDate(item.createTime) + '</div></div></div>';
            });
        } else { html += '<div class="empty-state" style="grid-column:1/-1;"><span>🎵</span><p>还没有创建歌单，去添加一首心情吧~</p></div>'; }
    });
    html += '</div></div>';
    container.innerHTML = html;
}

function loadFortuneContent(container) {
    var html = '<div class="content-section"><h3>我的签运</h3>';
    var now = new Date();
    var month = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var today = getLocalDateStr();

    request('/api/fortune/calendar?month=' + month, 'GET', null, function(res) {
        if (res.code === 200 && res.data && res.data.length > 0) {
            var todayFortune = res.data.find(function(d) { return d.date === today; });
            if (todayFortune && todayFortune.isChecked) {
                var fortuneNames = ['', '上上签', '上签', '中签', '下签', '下下签'];
                var fortuneName = fortuneNames[todayFortune.fortuneType] || '签运';
                html += '<div class="fortune-display">' +
                    '<div class="fortune-circle">' +
                    '<div class="fortune-name">' + (todayFortune.emotionTag || '今日') + ' · ' + fortuneName + '</div>' +
                    '<div class="fortune-text">' + (todayFortune.fortuneText || '万事顺遂') + '</div>' +
                    '</div>' +
                    '<div class="fortune-detail">' +
                    '<div class="yi">宜：积极乐观</div>' +
                    '<div class="ji">忌：消极抱怨</div>' +
                    '</div>' +
                    '</div>';
            } else {
                html += '<div class="empty-state"><span>🍀</span><p>今日还未签到，快去<a href="/fortune" style="color:var(--primary-color);">卜运页面</a>抽签吧~</p></div>';
            }
            html += '<h4 style="margin-top:30px;">本月签到日历</h4>';
            html += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:10px;">';
            var weekDays = ['日','一','二','三','四','五','六'];
            weekDays.forEach(function(w) { html += '<div style="text-align:center;font-size:16px;color:#9ca3af;padding:8px 0;">' + w + '</div>'; });
            var firstDay = new Date(parseInt(month.split('-')[0]), parseInt(month.split('-')[1]) - 1, 1).getDay();
            for (var i = 0; i < firstDay; i++) { html += '<div></div>'; }
            res.data.forEach(function(day) {
                var bgColor = '#f9fafb';
                var badge = '';
                if (day.isChecked && day.isRepair) { bgColor = '#FFFACD'; badge = '补'; }
                else if (day.isChecked) { bgColor = '#90EE90'; if (day.emotionTag) badge = day.emotionTag; }
                var isToday = day.date === today;
                var borderStyle = isToday ? 'border:2px solid #4a90d9;' : 'border:1px solid #e5e7eb;';
                html += '<div style="' + borderStyle + 'background:' + bgColor + ';color:#374151;text-align:center;padding:8px 4px;border-radius:6px;font-size:16px;min-height:50px;"><div style="font-weight:600;">' + day.day + '</div>' + (badge ? '<div style="font-size:12px;margin-top:2px;">' + badge + '</div>' : '') + '</div>';
            });
            html += '</div>';
            var checkedDays = res.data.filter(function(d) { return d.isChecked; });
            html += '<div style="margin-top:16px;font-size:18px;color:#6b7280;">本月已签到 <strong style="color:#4a90d9;">' + checkedDays.length + '</strong> 天</div>';
        } else { html += '<div class="empty-state"><span>🍀</span><p>暂无签运数据</p></div>'; }
        html += '</div>';
        container.innerHTML = html;
    });
}

function loadEditInfoContent(container) {
    var nickname = userStorage('userNickname') || document.getElementById('profileNickname').textContent || '树洞用户';
    var avatarSrc = document.getElementById('profileAvatar').src || '/images/default-avatar.png';
    var account = userStorage('userAccount') || '';
    var birthday = userStorage('userBirthday') || '';
    var constellation = userStorage('userConstellation') || '';
    var bio = userStorage('userBio') || '';

    var html = '<div class="content-section"><h3>个人信息</h3><div class="edit-info-container">';

    html += '<div class="edit-info-section"><h4>头像</h4><div class="edit-avatar-area"><img src="' + avatarSrc + '" class="edit-avatar-preview" id="editAvatarPreview"><div class="edit-avatar-btns"><button class="btn-edit-avatar" onclick="openAvatarView()">查看</button><button class="btn-edit-avatar" onclick="openAvatarUpload()">更换</button></div></div></div>';

    html += '<div class="edit-info-section"><h4>昵称</h4><div class="edit-input-group"><input type="text" id="editNickname" class="edit-input" value="' + escapeHtml(nickname) + '" maxlength="20"><button class="btn-save" onclick="saveNickname()">保存</button></div></div>';

    html += '<div class="edit-info-section"><h4>账号</h4><div class="edit-input-group"><input type="text" id="editAccount" class="edit-input" value="' + escapeHtml(account) + '" placeholder="设置你的账号" maxlength="20"><button class="btn-save" onclick="saveAccount()">保存</button></div></div>';

    html += '<div class="edit-info-section"><h4>个性标签</h4>';
    html += '<div class="user-tags-list" id="editTagsList"></div>';
    html += '<div class="tags-action-row" style="margin-top:8px;">';
    html += '<div class="add-tag-btn" onclick="showEditTagInput()"><span>+ 添加标签</span></div>';
    html += '</div>';
    html += '<div class="add-tag-input-area" id="editTagInputArea" style="display:none;">';
    html += '<input type="text" id="editNewTagInput" placeholder="输入标签（最多5字）" maxlength="5">';
    html += '<button onclick="addEditTag()">确定</button>';
    html += '<button onclick="hideEditTagInput()">取消</button>';
    html += '</div>';
    html += '</div>';

    html += '<div class="edit-info-section"><h4>出生日期</h4><div class="edit-input-group" style="gap:8px;">';
    html += '<select id="editBirthdayYear" class="edit-input" style="flex:1;" onchange="updateConstellationDisplay()">';
    html += '<option value="">年</option>';
    var selectedYear = birthday ? birthday.substring(0, 4) : '';
    for (var y = 2010; y >= 1950; y--) {
        html += '<option value="' + y + '"' + (selectedYear == y ? ' selected' : '') + '>' + y + '</option>';
    }
    html += '</select>';

    html += '<select id="editBirthdayMonth" class="edit-input" style="flex:1;" onchange="updateDayOptions();updateConstellationDisplay();">';
    html += '<option value="">月</option>';
    var selectedMonth = birthday ? parseInt(birthday.substring(5, 7)) : 0;
    for (var m = 1; m <= 12; m++) {
        html += '<option value="' + m + '"' + (selectedMonth == m ? ' selected' : '') + '>' + m + '月</option>';
    }
    html += '</select>';

    html += '<select id="editBirthdayDay" class="edit-input" style="flex:1;" onchange="updateConstellationDisplay()">';
    html += '<option value="">日</option>';
    var selectedDay = birthday ? parseInt(birthday.substring(8, 10)) : 0;
    var daysInMonth = getDaysInMonth(selectedYear || 2000, selectedMonth || 1);
    for (var d = 1; d <= daysInMonth; d++) {
        html += '<option value="' + d + '"' + (selectedDay == d ? ' selected' : '') + '>' + d + '日</option>';
    }
    html += '</select>';
    html += '</div></div>';

    html += '<div class="edit-info-section"><h4>星座</h4><div class="edit-input-group"><span id="editConstellation" style="font-size:22px;color:#4a90d9;padding:10px 0;">' + (constellation || '选择出生日期后自动显示') + '</span></div></div>';

    html += '<div class="edit-info-section"><h4>个人简介</h4><textarea id="editBio" class="edit-textarea" placeholder="介绍一下自己...（最多200字）" maxlength="200">' + escapeHtml(bio) + '</textarea><div class="edit-char-count"><span id="editBioCharCount">' + (bio ? bio.length : 0) + '</span>/200</div><button class="btn-save" onclick="saveBio()" style="margin-top:12px;">保存简介</button></div>';

    html += '</div></div>';
    container.innerHTML = html;

    setTimeout(function() { renderEditTags(); }, 100);

    var bioTextarea = document.getElementById('editBio');
    if (bioTextarea) {
        bioTextarea.addEventListener('input', function() {
            document.getElementById('editBioCharCount').textContent = this.value.length;
        });
    }
}

function saveNickname() {
    var newNickname = document.getElementById('editNickname').value.trim();
    if (!newNickname) { alert('昵称不能为空'); return; }
    document.getElementById('profileNickname').textContent = newNickname;
    userStorage('userNickname', newNickname);
    alert('昵称修改成功！');
}

// ==================== 轮播 ====================
function initCarousel() {
    document.querySelectorAll('.indicator').forEach(function(ind) { ind.addEventListener('click', function() { switchSlide(parseInt(this.dataset.index)); }); });
}

function switchSlide(index) {
    currentSlide = index;
    var carousel = document.getElementById('topCarousel');
    if (index === 1) carousel.classList.add('slide-to-messages');
    else carousel.classList.remove('slide-to-messages');
    document.querySelectorAll('.indicator').forEach(function(ind, i) { ind.classList.toggle('active', i === index); });
}

// ==================== 留言 ====================
var messages = [];
function loadMessages() {
    messages = [
        {id:1,nickname:'小明',content:'加油！明天会更好！',time:'2024-03-15 14:30:00',anonymous:false},
        {id:2,nickname:'匿名用户',content:'你的树洞很有意思~',time:'2024-03-14 10:20:00',anonymous:true},
        {id:3,nickname:'小红',content:'每天都要开心哦！',time:'2024-03-13 16:45:00',anonymous:false},
    ];
    renderMessages();
}
function renderMessages() {
    if (messages.length === 0) { document.getElementById('messageEmpty').style.display = 'block'; return; }
    document.getElementById('messageEmpty').style.display = 'none';
    var messageHTML = '';
    var doubled = messages.concat(messages);
    doubled.forEach(function(msg) { messageHTML += '<div class="message-bubble" onclick="openMessageDetail(' + msg.id + ')"><span class="msg-nickname">' + (msg.anonymous ? '匿名' : msg.nickname) + '</span>：' + msg.content + '</div>'; });
    ['#messageTrack1','#messageTrack2','#messageTrack3'].forEach(function(sel) {
        var track = document.querySelector(sel + ' .message-track-inner');
        if (track) track.innerHTML = messageHTML;
    });
}
function showWriteMessageModal() { document.getElementById('writeMessageModal').style.display = 'flex'; }
function closeWriteMessageModal() { document.getElementById('writeMessageModal').style.display = 'none'; }
function sendMessage() {
    var content = document.getElementById('msgContent').value.trim();
    if (!content) { alert('请输入留言内容'); return; }
    messages.unshift({id:messages.length+1,nickname:'我',content:content,time:new Date().toISOString(),anonymous:false});
    renderMessages();
    closeWriteMessageModal();
    alert('留言发送成功！');
}
function openMessageDetail(msgId) {
    var msg = messages.find(function(m) { return m.id === msgId; });
    if (!msg) return;
    document.getElementById('msgDetailHeader').innerHTML = '<div style="font-weight:600;font-size:20px;">' + (msg.anonymous ? '匿名用户' : msg.nickname) + '</div><div style="font-size:16px;color:#9ca3af;">' + msg.time + '</div>';
    document.getElementById('msgDetailBody').innerHTML = msg.content;
    document.getElementById('messageDetailModal').style.display = 'flex';
}
function closeMessageDetail() { document.getElementById('messageDetailModal').style.display = 'none'; }
function replyMessage() { alert('回复功能开发中...'); }
function deleteMessage() { if (confirm('确定删除？')) { closeMessageDetail(); } }

// ==================== 头像操作 ====================
function showAvatarFallback() {
    var canvas = document.createElement('canvas'); canvas.width = 120; canvas.height = 120;
    var ctx = canvas.getContext('2d'); ctx.fillStyle = '#4a90d9'; ctx.fillRect(0,0,120,120);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 40px Microsoft YaHei'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('用',60,60);
    document.getElementById('profileAvatar').src = canvas.toDataURL();
}
function openAvatarView() { document.getElementById('avatarViewImg').src = document.getElementById('profileAvatar').src; document.getElementById('avatarViewModal').style.display = 'flex'; }
function closeAvatarView() { document.getElementById('avatarViewModal').style.display = 'none'; }
function openAvatarUpload() { document.getElementById('avatarUploadModal').style.display = 'flex'; }
function closeAvatarUpload() { document.getElementById('avatarUploadModal').style.display = 'none'; }
function switchUploadTab(tab) {
    document.querySelectorAll('.upload-tab').forEach(function(t){t.classList.remove('active');});
    document.querySelectorAll('.upload-panel').forEach(function(p){p.classList.remove('active');});
    document.querySelector('.upload-tab[data-tab="'+tab+'"]').classList.add('active');
    document.getElementById('panel-'+tab).classList.add('active');
}
function loadSystemAvatars() {
    var html = '';
    for (var i = 1; i <= 10; i++) { html += '<img src="/images/default' + i + '.png" class="system-avatar-item" onclick="selectSystemAvatar(this)" onerror="this.style.display=\'none\'">'; }
    document.getElementById('systemAvatars').innerHTML = html;
}
function selectSystemAvatar(el) { document.querySelectorAll('.system-avatar-item').forEach(function(e){e.classList.remove('selected');}); el.classList.add('selected'); selectedSystemAvatar = el.src; }
function confirmSystemAvatar() {
    if (!selectedSystemAvatar) { alert('请先选择头像'); return; }
    document.getElementById('profileAvatar').src = selectedSystemAvatar;
    userStorage('userAvatar', selectedSystemAvatar);
    syncNavAvatar(selectedSystemAvatar);
    closeAvatarUpload();
    alert('头像更新成功！');
}

// ==================== 图片裁剪 ====================
function initCropImage() {
    var fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.addEventListener('change', handleFileSelect);
    var cropImage = document.getElementById('cropImage');
    if (cropImage) {
        cropImage.addEventListener('wheel', function(e) { e.preventDefault(); cropScale = Math.max(0.5, Math.min(2, cropScale + (e.deltaY > 0 ? -0.1 : 0.1))); updateCropTransform(); });
        cropImage.addEventListener('mousedown', function(e) { isDragging = true; dragStartX = e.clientX - cropTranslateX; dragStartY = e.clientY - cropTranslateY; e.preventDefault(); });
    }
    document.addEventListener('mousemove', function(e) { if (isDragging) { cropTranslateX = e.clientX - dragStartX; cropTranslateY = e.clientY - dragStartY; updateCropTransform(); } });
    document.addEventListener('mouseup', function() { isDragging = false; });
}
function handleFileSelect(event) {
    var file = event.target.files[0]; if (!file) return;
    if (file.size > 5*1024*1024) { alert('文件不能超过5MB'); return; }
    var reader = new FileReader();
    reader.onload = function(e) { cropImageData = e.target.result; showCropArea(e.target.result); };
    reader.readAsDataURL(file);
}
function handleFileDrop(event) {
    event.preventDefault();
    var file = event.dataTransfer.files[0];
    if (file) { var input = document.getElementById('fileInput'); var dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; handleFileSelect({target:input}); }
}
function showCropArea(src) { document.getElementById('uploadDropzone').style.display = 'none'; document.getElementById('cropArea').style.display = 'block'; document.getElementById('cropImage').src = src; cropScale=1;cropTranslateX=0;cropTranslateY=0;updateCropTransform(); }
function updateCropTransform() { var img = document.getElementById('cropImage'); if (img) img.style.transform = 'translate('+cropTranslateX+'px,'+cropTranslateY+'px) scale('+cropScale+')'; }
function cancelCrop() { document.getElementById('cropArea').style.display='none'; document.getElementById('uploadDropzone').style.display='block'; cropImageData=null; }
function confirmCrop() {
    if (!cropImageData) { alert('请先选择图片'); return; }
    document.getElementById('profileAvatar').src = cropImageData;
    userStorage('userAvatar', cropImageData);
    syncNavAvatar(cropImageData);
    closeAvatarUpload();
    alert('头像上传成功！');
}

// ==================== 个性标签 ====================
function renderUserTags() {
    var container = document.getElementById('userTagsList');
    if (!container) return;
    if (userTags.length === 0) { container.innerHTML = '<span style="font-size:20px;color:#9ca3af;">还没有标签</span>'; return; }
    var visible = userTags.slice(0,2);
    container.innerHTML = visible.map(function(t,i){return '<span class="user-tag">'+t+'<span class="tag-remove" onclick="removeUserTag('+i+')">×</span></span>';}).join('');
    var moreBtn = document.getElementById('moreTagsBtn');
    if (moreBtn) { moreBtn.style.display = userTags.length > 2 ? 'inline-block' : 'none'; }
}
function showAddTagInput() { document.getElementById('addTagInputArea').style.display='flex'; document.getElementById('newTagInput').focus(); }
function hideAddTagInput() { document.getElementById('addTagInputArea').style.display='none'; document.getElementById('newTagInput').value=''; }

function addUserTag() {
    var tag = document.getElementById('newTagInput').value.trim();
    if (!tag) { alert('请输入标签'); return; }
    if (userTags.length >= 8) { alert('最多8个标签'); return; }
    userTags.push(tag);
    userStorageJSON('userTags', userTags);
    renderUserTags();
    hideAddTagInput();
}

function removeUserTag(index) { userTags.splice(index,1); userStorageJSON('userTags', userTags); renderUserTags(); }
function goToEditInfo() { var nav = document.querySelector('[data-section="editInfo"]'); if (nav) selectNavSection(nav, 'editInfo'); }

// ==================== 设置弹窗 ====================
function showSettingsModal() { document.getElementById('settingsModal').style.display = 'flex'; }
function closeSettingsModal() { document.getElementById('settingsModal').style.display = 'none'; }

// ==================== 返回顶部 ====================
function scrollToTop() { var ca = document.getElementById('contentArea'); if (ca) ca.scrollTo({top:0,behavior:'smooth'}); }

// ==================== 工具函数 ====================
function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

// ==================== 全局事件 ====================
document.addEventListener('click', function(e) { if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none'; });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { closeAvatarView(); closeMessageDetail(); } });
(function() {
    var ca = document.getElementById('contentArea');
    var btn = document.getElementById('backToTop');
    if (ca && btn) { ca.addEventListener('scroll', function() { btn.classList.toggle('visible', ca.scrollTop > 300); }); }
})();

// ==================== 个人信息保存函数 ====================
function saveNickname() {
    var newNickname = document.getElementById('editNickname').value.trim();
    if (!newNickname) { alert('昵称不能为空'); return; }
    document.getElementById('profileNickname').textContent = newNickname;
    document.getElementById('profileNickname').title = newNickname;
    userStorage('userNickname', newNickname);
    alert('昵称修改成功！');
}

function saveAccount() {
    var account = document.getElementById('editAccount').value.trim();
    userStorage('userAccount', account);
    var display = document.getElementById('profileAccount');
    if (display) display.textContent = account || '未设置';
    alert('账号保存成功！');
}

function addPersonalityTag() {
    var input = document.getElementById('editPersonalityTag');
    var tag = input.value.trim();
    if (!tag) { alert('请输入标签'); return; }
    if (tag.length > 5) { alert('标签最多5个字'); return; }

    for (var i = 0; i < userTags.length; i++) {
        if (userTags[i] === tag) { alert('标签已存在'); return; }
    }
    if (userTags.length >= 8) { alert('最多8个标签'); return; }

    userTags.push(tag);
    userStorageJSON('userTags', userTags);
    renderUserTags();
    input.value = '';
    alert('标签添加成功！');
}

function saveBio() {
    var bio = document.getElementById('editBio').value.trim();
    userStorage('userBio', bio);
    var display = document.getElementById('profileBio');
    if (display) display.textContent = bio || '未设置';
    alert('个人简介保存成功！');
}

function updateDayOptions() {
    var year = parseInt(document.getElementById('editBirthdayYear').value) || 2000;
    var month = parseInt(document.getElementById('editBirthdayMonth').value) || 1;
    var daySelect = document.getElementById('editBirthdayDay');
    var currentDay = parseInt(daySelect.value) || 0;
    var daysInMonth = getDaysInMonth(year, month);

    daySelect.innerHTML = '<option value="">日</option>';
    for (var d = 1; d <= daysInMonth; d++) {
        daySelect.innerHTML += '<option value="' + d + '"' + (currentDay == d ? ' selected' : '') + '>' + d + '日</option>';
    }
}

function updateConstellationDisplay() {
    var year = document.getElementById('editBirthdayYear').value;
    var month = document.getElementById('editBirthdayMonth').value;
    var day = document.getElementById('editBirthdayDay').value;

    if (year && month && day) {
        var birthday = year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        userStorage('userBirthday', birthday);

        var constellation = getConstellation(parseInt(month), parseInt(day));
        userStorage('userConstellation', constellation);

        var el = document.getElementById('editConstellation');
        if (el) el.textContent = constellation;

        var displayBirthday = document.getElementById('profileBirthdayDisplay');
        if (displayBirthday) displayBirthday.textContent = birthday;
        var displayConstellation = document.getElementById('profileConstellation');
        if (displayConstellation) displayConstellation.textContent = constellation;
    }
}

function getConstellation(month, day) {
    if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return '白羊座';
    if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return '金牛座';
    if ((month == 5 && day >= 21) || (month == 6 && day <= 21)) return '双子座';
    if ((month == 6 && day >= 22) || (month == 7 && day <= 22)) return '巨蟹座';
    if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return '狮子座';
    if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return '处女座';
    if ((month == 9 && day >= 23) || (month == 10 && day <= 23)) return '天秤座';
    if ((month == 10 && day >= 24) || (month == 11 && day <= 22)) return '天蝎座';
    if ((month == 11 && day >= 23) || (month == 12 && day <= 21)) return '射手座';
    if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) return '摩羯座';
    if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) return '水瓶座';
    return '双鱼座';
}

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
}

function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== 背景图操作 ====================
function toggleBgOptions() {
    var panel = document.getElementById('bgOptionsPanel');
    if (panel) { panel.classList.toggle('expanded'); }
}

function viewBackground() {
    var bgImg = document.querySelector('.bg-image');
    if (bgImg && bgImg.src && bgImg.style.display !== 'none') {
        var viewModal = document.createElement('div');
        viewModal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:10000;display:flex;align-items:center;justify-content:center;cursor:pointer;';
        viewModal.innerHTML = '<img src="' + bgImg.src + '" style="max-width:90vw;max-height:90vh;object-fit:contain;">';
        viewModal.onclick = function() { document.body.removeChild(viewModal); };
        document.body.appendChild(viewModal);
    } else {
        alert('还没有设置背景图');
    }
    document.getElementById('bgOptionsPanel').classList.remove('expanded');
}

function changeBackground() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        var file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { alert('图片不能超过5MB'); return; }
        var reader = new FileReader();
        reader.onload = function(ev) {
            var bgImg = document.querySelector('.bg-image');
            if (bgImg) {
                bgImg.src = ev.target.result;
                bgImg.style.display = 'block';
            }
            localStorage.setItem('profileBackground', ev.target.result);
            alert('背景图更换成功！');
        };
        reader.readAsDataURL(file);
    };
    input.click();
    document.getElementById('bgOptionsPanel').classList.remove('expanded');
}

function showEditTagInput() {
    document.getElementById('editTagInputArea').style.display = 'flex';
    document.getElementById('editNewTagInput').focus();
}

function hideEditTagInput() {
    document.getElementById('editTagInputArea').style.display = 'none';
    document.getElementById('editNewTagInput').value = '';
}

function addEditTag() {
    var tag = document.getElementById('editNewTagInput').value.trim();
    if (!tag) { alert('请输入标签'); return; }
    if (tag.length > 5) { alert('标签最多5个字'); return; }
    if (userTags.length >= 8) { alert('最多8个标签'); return; }
    for (var i = 0; i < userTags.length; i++) {
        if (userTags[i] === tag) { alert('标签已存在'); return; }
    }
    userTags.push(tag);
    userStorageJSON('userTags', userTags);
    renderUserTags();
    renderEditTags();
    hideEditTagInput();
}

function renderEditTags() {
    var container = document.getElementById('editTagsList');
    if (!container) return;
    if (userTags.length === 0) {
        container.innerHTML = '<span style="font-size:20px;color:#9ca3af;">还没有标签</span>';
        return;
    }
    container.innerHTML = userTags.map(function(t, i) {
        return '<span class="user-tag">' + t + '<span class="tag-remove" onclick="removeEditTag(' + i + ')">×</span></span>';
    }).join('');
}

function removeEditTag(index) {
    userTags.splice(index, 1);
    userStorageJSON('userTags', userTags);
    renderUserTags();
    renderEditTags();
}

// ==================== 打开详情弹窗 ====================
function openTreeholeDetailInProfile(holeId) {
    ensureTreeholeDetailModalExists();
    currentCollectHoleId = holeId;
    loadTreeholeDetailInModal(holeId);
}

function openPlaylistDetailInProfile(playlistId) {
    openDetail(playlistId);
}

// ==================== 点击内容卡片打开详情 ====================
document.addEventListener('click', function(e) {
    var card = e.target.closest('.content-card');
    if (!card) return;

    var holeId = card.getAttribute('data-holeid');
    var playlistId = card.getAttribute('data-playlistid');

    if (holeId) {
        ensureTreeholeDetailModalExists();
        currentCollectHoleId = parseInt(holeId);
        loadTreeholeDetailInModal(parseInt(holeId));
    }
    if (playlistId) {
        if (typeof openDetail === 'function') {
            openDetail(parseInt(playlistId));
        } else {
            window.location.href = '/planet';
        }
    }
});

// ==================== 设置子页面 ====================
function showFeedbackModal() {
    document.getElementById('feedbackModal').style.display = 'flex';
    document.getElementById('feedbackContent').value = '';
    document.getElementById('feedbackCharCount').textContent = '0';
}
function closeFeedbackModal() { document.getElementById('feedbackModal').style.display = 'none'; }
function submitFeedback() {
    var content = document.getElementById('feedbackContent').value.trim();
    if (!content) { alert('请输入反馈内容'); return; }
    alert('感谢你的反馈！');
    closeFeedbackModal();
}

function showHelpModal() { document.getElementById('helpModal').style.display = 'flex'; }
function closeHelpModal() { document.getElementById('helpModal').style.display = 'none'; }

function showAccountModal() {
    document.getElementById('accountModal').style.display = 'flex';
    document.getElementById('oldPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}
function closeAccountModal() { document.getElementById('accountModal').style.display = 'none'; }
function changePassword() {
    var oldPwd = document.getElementById('oldPassword').value;
    var newPwd = document.getElementById('newPassword').value;
    var confirmPwd = document.getElementById('confirmPassword').value;
    if (!oldPwd) { alert('请输入原密码'); return; }
    if (!newPwd || newPwd.length < 6) { alert('新密码至少6位'); return; }
    if (newPwd !== confirmPwd) { alert('两次密码不一致'); return; }
    request('/api/user/changePassword', 'POST', {oldPassword: oldPwd, newPassword: newPwd}, function(res) {
        if (res.code === 200) { alert('密码修改成功！'); closeAccountModal(); }
        else { alert(res.msg); }
    });
}

// 反馈字数统计
document.addEventListener('input', function(e) {
    if (e.target.id === 'feedbackContent') {
        document.getElementById('feedbackCharCount').textContent = e.target.value.length;
    }
});
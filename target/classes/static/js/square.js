// A任务：广场交互逻辑 - 扑克牌翻转版（单击翻开，单击反面翻回去）

var currentTagId = null;
var currentSortType = 1;
var currentPage = 1;
var currentHoleId = null;
var flippedCards = {};

document.addEventListener('DOMContentLoaded', function() {
    // ========== 读取URL参数，自动切换排序 ==========
    var params = new URLSearchParams(window.location.search);
    var sortParam = params.get('sort');
    if (sortParam === '2') {
        currentSortType = 2;
        document.querySelectorAll('.sort-option').forEach(function(opt) {
            opt.classList.remove('active');
        });
        var hotOpt = document.querySelector('.sort-option[data-sort="2"]');
        if (hotOpt) hotOpt.classList.add('active');
    } else if (sortParam === '1') {
        currentSortType = 1;
        document.querySelectorAll('.sort-option').forEach(function(opt) {
            opt.classList.remove('active');
        });
        var newOpt = document.querySelector('.sort-option[data-sort="1"]');
        if (newOpt) newOpt.classList.add('active');
    }
    // ========== URL参数读取结束 ==========

    loadTags();
    loadTreeholes();

    var emotionSelect = document.getElementById('emotionSelect');
    if (emotionSelect) {
        emotionSelect.addEventListener('click', function(e) {
            if (e.target.classList.contains('emotion-option')) {
                document.querySelectorAll('#emotionSelect .emotion-option').forEach(function(el) {
                    el.classList.remove('selected');
                });
                e.target.classList.add('selected');
            }
        });
    }

    var publishContent = document.getElementById('publishContent');
    if (publishContent) {
        publishContent.addEventListener('input', function() {
            var count = this.value.length;
            var countDisplay = document.getElementById('charCount');
            if (countDisplay) {
                countDisplay.textContent = count + '/500';
                countDisplay.style.color = count > 500 ? '#e74c3c' : '';
            }
        });
    }
});

// ========== 加载情绪标签 ==========
function loadTags() {
    request('/api/emotionTag/list', 'GET', null, function(res) {
        if (res.code === 200) {
            var tagBar = document.getElementById('tagBar');
            if (!tagBar) return;
            var html = '<span class="tag-btn active" onclick="filterByTag(null)">🌐 全部</span>';

            var emojis = ['😊', '😡', '😢', '😰', '😌'];
            res.data.forEach(function(tag, index) {
                var emoji = emojis[index] || '🏷️';
                html += '<span class="tag-btn" data-tag="' + tag.tagId + '" onclick="filterByTag(' + tag.tagId + ')" style="background:' + tag.color + '20;color:' + tag.color + ';border-color:' + tag.color + '40;">' + emoji + ' ' + tag.tagName + '</span>';
            });
            tagBar.innerHTML = html;
        }
    });
}

// ========== 筛选标签 ==========
function filterByTag(tagId) {
    currentTagId = tagId;
    currentPage = 1;

    document.querySelectorAll('.tag-btn').forEach(function(btn) {
        btn.classList.remove('active');
    });

    if (tagId) {
        var targetBtn = document.querySelector('.tag-btn[data-tag="' + tagId + '"]');
        if (targetBtn) targetBtn.classList.add('active');
    } else {
        var allBtn = document.querySelector('.tag-btn');
        if (allBtn) allBtn.classList.add('active');
    }

    loadTreeholes();
}

// ========== 切换排序 ==========
function changeSort(sortType) {
    currentSortType = sortType;
    currentPage = 1;

    document.querySelectorAll('.sort-option').forEach(function(opt) {
        opt.classList.remove('active');
    });

    var activeOpt = document.querySelector('.sort-option[data-sort="' + sortType + '"]');
    if (activeOpt) activeOpt.classList.add('active');

    loadTreeholes();
}

// ========== 加载树洞列表 ==========
function loadTreeholes() {
    var url = '/api/treehole/list?sortType=' + currentSortType + '&page=' + currentPage + '&pageSize=20';
    if (currentTagId) {
        url += '&tagId=' + currentTagId;
    }

    request(url, 'GET', null, function(res) {
        if (res.code === 200) {
            var grid = document.getElementById('treeholeGrid');
            if (!grid) return;

            if (res.data.list && res.data.list.length > 0) {
                grid.innerHTML = res.data.list.map(function(item, index) {
                    var tagColor = item.tagColor || '#FFD700';
                    var tagName = item.tagName || '标签';
                    var content = item.content.length > 130 ? item.content.substring(0, 130) + '...' : item.content;

                    var patterns = ['🌳', '🌙', '⭐', '🌈', '🦋', '🌸', '🎭', '💫', '🔮', '🎨'];
                    var pattern = patterns[index % patterns.length];

                    var isFlipped = flippedCards[item.holeId] ? ' flipped' : '';

                    return '<div class="flip-card' + isFlipped + '" id="card-' + item.holeId + '" data-hole-id="' + item.holeId + '">' +
                        '<div class="flip-card-inner">' +
                        '<div class="flip-card-front" onclick="flipCardOpen(' + item.holeId + ', event)">' +
                        '<div class="card-decoration"></div>' +
                        '<div class="card-pattern">' + pattern + '</div>' +
                        '<div class="card-title">情绪树洞</div>' +
                        '<div class="card-hint">👆 点击翻开</div>' +
                        '</div>' +
                        '<div class="flip-card-back" onclick="flipCardClose(' + item.holeId + ', event)">' +
                        '<span class="tag-badge" style="background:' + tagColor + '">' + tagName + '</span>' +
                        '<div class="card-content">' + content + '</div>' +
                        '<div class="card-stats">' +
                        '<span>❤️ ' + (item.likeCount || 0) + '</span>' +
                        '<span>💬 ' + (item.commentCount || 0) + '</span>' +
                        '<span>⭐ ' + (item.collectCount || 0) + '</span>' +
                        '</div>' +
                        '<button class="btn-detail" onclick="event.stopPropagation(); openDetail(' + item.holeId + ')">📖 查看详情</button>' +
                        '<div class="card-hint" style="font-size:10px;color:#999;text-align:center;margin-top:5px;">👆 再次点击翻回去</div>' +
                        '</div>' +
                        '</div>' +
                        '</div>';
                }).join('');
            } else {
                grid.innerHTML =
                    '<div class="empty-state">' +
                    '<div class="empty-icon">🌳</div>' +
                    '<p>这里空空如也</p>' +
                    '<p class="empty-hint">快来发布第一条树洞吧！</p>' +
                    '</div>';
            }
        }
    });
}

// ========== 翻开卡片 ==========
function flipCardOpen(holeId, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    var card = document.getElementById('card-' + holeId);
    if (!card) return;
    if (card.classList.contains('flipped')) return;
    card.classList.add('flipped');
    flippedCards[holeId] = true;
}

// ========== 翻回卡片 ==========
function flipCardClose(holeId, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    var card = document.getElementById('card-' + holeId);
    if (!card) return;
    if (!card.classList.contains('flipped')) return;
    card.classList.remove('flipped');
    delete flippedCards[holeId];
}

// ========== 打开详情弹窗（统一使用收藏弹窗） ==========
function openDetail(holeId) {
    if (typeof viewTreeholeCollect === 'function') {
        viewTreeholeCollect(holeId);
    }
}

// ========== 格式化日期 ==========
function formatDate(dateStr) {
    if (!dateStr) return '';
    var date = new Date(dateStr);
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    var hours = String(date.getHours()).padStart(2, '0');
    var minutes = String(date.getMinutes()).padStart(2, '0');
    return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
}

// ========== 动画关键帧 ==========
var styleSheet2 = document.createElement('style');
styleSheet2.textContent = '@keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(-15px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }' +
    '@keyframes toastOut { from { opacity:1; transform:translateX(-50%) translateY(0); } to { opacity:0; transform:translateX(-50%) translateY(-15px); } }';
document.head.appendChild(styleSheet2);

// ========== ESC关闭弹窗 ==========
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeDetailModal();
        closePublishModal();
        closeLoginModal();
    }
});
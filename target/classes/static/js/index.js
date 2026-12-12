// B任务：首页交互逻辑
// 功能：加载最新树洞（9条）、热门树洞（9条）、推荐歌单（9条）
// 单击卡片弹出详情弹窗（复用square.js的openDetail函数）

document.addEventListener('DOMContentLoaded', function() {
    loadHomeData();
});

function loadHomeData() {
    request('/api/home/data', 'GET', null, function(res) {
        if (res.code === 200) {
            var data = res.data;
            renderTreeholes('latestTreeholes', data.latestTreeholes, 9);
            renderTreeholes('hotTreeholes', data.hotTreeholes, 9);
            renderPlaylists('latestPlaylists', data.latestPlaylists, 9);
        } else {
            showEmptyState('latestTreeholes');
            showEmptyState('hotTreeholes');
            showEmptyState('latestPlaylists');
        }
    });
}

function showEmptyState(containerId) {
    var container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p>暂无数据</p></div>';
    }
}

function renderTreeholes(containerId, list, maxCount) {
    var container = document.getElementById(containerId);
    if (!container) return;

    if (list && list.length > 0) {
        var displayList = list.slice(0, maxCount);
        var html = '';

        displayList.forEach(function(item) {
            var tagBadge = '<span class="tag-badge" style="background:' + (item.tagColor || '#FFD700') + '">' + (item.tagName || '未知') + '</span>';
            var title = item.title || '无标题';
            var content = (item.content || '').length > 80 ? item.content.substring(0, 80) + '...' : (item.content || '');

            html += '<div class="home-card" onclick="openDetail(' + item.holeId + ')" title="点击查看详情">' +
                tagBadge +
                '<h3 style="font-size:22px;margin:10px 0;color:var(--text-color);">' + escapeHtml(title) + '</h3>' +
                '<div class="card-content">' + escapeHtml(content) + '</div>' +
                '<div class="card-stats">' +
                '<span>❤️ ' + (item.likeCount || 0) + '</span>' +
                '<span>💬 ' + (item.commentCount || 0) + '</span>' +
                '<span>⭐ ' + (item.collectCount || 0) + '</span>' +
                '</div></div>';
        });

        var remaining = maxCount - displayList.length;
        for (var i = 0; i < remaining; i++) {
            html += '<div class="home-card" style="opacity:0.5;"><div style="text-align:center;padding-top:80px;color:#999;"><div style="font-size:56px;">📭</div><p style="font-size:22px;">期待更多分享</p></div></div>';
        }
        container.innerHTML = html;
    }
}

function renderPlaylists(containerId, list, maxCount) {
    var container = document.getElementById(containerId);
    if (!container) return;

    if (list && list.length > 0) {
        var displayList = list.slice(0, maxCount);
        var html = '';

        displayList.forEach(function(item) {
            var tagBadge = '<span class="tag-badge" style="background:' + (item.tagColor || '#FFD700') + '">' + (item.tagName || '未知') + '</span>';

            html += '<div class="home-card playlist-card" onclick="openPlaylistDetail(' + item.playlistId + ')" title="点击查看详情">' +
                tagBadge +
                '<div class="card-title">' + escapeHtml(item.title || '无标题') + '</div>' +
                '<div class="card-platform">📻 ' + escapeHtml(item.platform || '') + ' · ' + escapeHtml(item.userName || '') + '</div>' +
                '<div style="flex:1;"></div>' +
                '<div class="card-stats">' +
                '<span>❤️ ' + (item.likeCount || 0) + '</span>' +
                '<span>💬 ' + (item.commentCount || 0) + '</span>' +
                '<span>⭐ ' + (item.collectCount || 0) + '</span>' +
                '</div></div>';
        });

        var remaining = maxCount - displayList.length;
        for (var i = 0; i < remaining; i++) {
            html += '<div class="home-card" style="opacity:0.5;"><div style="text-align:center;padding-top:80px;color:#999;"><div style="font-size:56px;">🎶</div><p style="font-size:22px;">期待更多歌单</p></div></div>';
        }
        container.innerHTML = html;
    }
}

function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========== 打开歌单详情（直接复用星球页面的openDetail） ==========
function openPlaylistDetail(playlistId) {
    if (typeof openDetail === 'function') {
        openDetail(playlistId);
    } else {
        window.location.href = '/planet';
    }
}
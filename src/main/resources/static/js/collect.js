// B任务：收藏下拉框交互逻辑（导航栏中使用）
// 这个文件用于处理导航栏收藏下拉框的歌单部分

/**
 * 加载收藏列表到导航栏下拉框
 * 在common.js中被调用
 */

// 加载树洞收藏到下拉框
function loadNavTreeholeCollects() {
    if (!getToken()) return;

    request('/api/collect/list?type=1', 'GET', null, function(res) {
        var container = document.getElementById('treeholeCollectList');
        if (res.code === 200 && res.data && res.data.length > 0) {
            var html = '';
            res.data.slice(0, 5).forEach(function(item) {
                html += '<div class="collect-item" onclick="window.location.href=\'/square\'" style="padding:8px 10px;cursor:pointer;border-bottom:1px solid var(--border-color);">' +
                    '<span>📝</span> 树洞 #' + item.targetId +
                    '<span style="color:#999;font-size:11px;float:right;">' + formatCollectDate(item.createTime) + '</span>' +
                    '</div>';
            });
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p style="color:#999;text-align:center;padding:20px;">暂无收藏</p>';
        }
    });
}

// 加载歌单收藏到下拉框
function loadNavPlaylistCollects() {
    if (!getToken()) return;

    request('/api/collect/list?type=2', 'GET', null, function(res) {
        var container = document.getElementById('playlistCollectList');
        if (res.code === 200 && res.data && res.data.length > 0) {
            var html = '';
            res.data.slice(0, 5).forEach(function(item) {
                html += '<div class="collect-item" onclick="window.location.href=\'/playlist_detail?id=' + item.targetId + '\'" style="padding:8px 10px;cursor:pointer;border-bottom:1px solid var(--border-color);">' +
                    '<span>🎵</span> 歌单 #' + item.targetId +
                    '<span style="color:#999;font-size:11px;float:right;">' + formatCollectDate(item.createTime) + '</span>' +
                    '</div>';
            });
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p style="color:#999;text-align:center;padding:20px;">暂无收藏</p>';
        }
    });
}

// 格式化日期（简短版）
function formatCollectDate(dateStr) {
    if (!dateStr) return '';
    var date = new Date(dateStr);
    var now = new Date();
    var diff = now - date;

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    return (date.getMonth() + 1) + '-' + date.getDate();
}

// 更新common.js中的loadTreeholeCollects和loadPlaylistCollects
// 使其调用上面的函数
if (typeof loadTreeholeCollects === 'undefined') {
    var loadTreeholeCollects = loadNavTreeholeCollects;
}
if (typeof loadPlaylistCollects === 'undefined') {
    var loadPlaylistCollects = loadNavPlaylistCollects;
}
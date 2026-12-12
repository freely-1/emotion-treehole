// ========== 星球页面交互逻辑 ==========

var currentTagId = null;
var currentSortType = 1;
var currentPage = 1;
var isLoading = false;
var hasMore = true;
var pageSize = 15;

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    if (!document.getElementById('planetTagBar')) return; // 不在星球页面就不初始化
    loadPlanetTags();
    loadTopPlaylist();
    loadPlaylistList();
    initInfiniteScroll();
});

// 加载情绪标签（与广场样式一致，带emoji）
function loadPlanetTags() {
    var tagBar = document.getElementById('planetTagBar');
    if (!tagBar) return;
    request('/api/emotionTag/list', 'GET', null, function(res) {
        if (res.code === 200) {
            var html = '<span class="planet-tag-btn active" onclick="filterByTag(null)">🌐 全部</span>';

            var emojiMap = {
                '开心': '😊',
                '愤怒': '😡',
                '悲伤': '😢',
                '焦虑': '😰',
                '平静': '😌'
            };
            var defaultEmojis = ['😊', '😡', '😢', '😰', '😌'];

            res.data.forEach(function(tag, index) {
                var emoji = emojiMap[tag.tagName] || defaultEmojis[index] || '🎵';
                html += `<span class="planet-tag-btn" style="background:${tag.color}20;color:${tag.color};border-color:${tag.color}40;" onclick="filterByTag(${tag.tagId})">${emoji} ${tag.tagName}</span>`;
            });
            tagBar.innerHTML = html;
        }
    });
}

// 按标签筛选
function filterByTag(tagId) {
    currentTagId = tagId;
    currentPage = 1;
    hasMore = true;

    document.querySelectorAll('.planet-tag-btn').forEach(function(btn) {
        btn.classList.remove('active');
    });
    if (tagId) {
        var targetBtn = document.querySelector(`.planet-tag-btn[onclick="filterByTag(${tagId})"]`);
        if (targetBtn) targetBtn.classList.add('active');
    } else {
        var allBtn = document.querySelector('.planet-tag-btn[onclick="filterByTag(null)"]');
        if (allBtn) allBtn.classList.add('active');
    }

    loadPlaylistList();
    loadTopPlaylist();
}

// 切换排序
function changePlanetSort(sortType) {
    currentSortType = sortType;
    currentPage = 1;
    hasMore = true;

    document.querySelectorAll('.planet-sort-option').forEach(function(opt) {
        opt.classList.remove('active');
    });
    var targetOpt = document.querySelector(`.planet-sort-option[onclick="changePlanetSort(${sortType})"]`);
    if (targetOpt) targetOpt.classList.add('active');

    loadPlaylistList();
    loadTopPlaylist();
}

// 加载当月最受欢迎歌单
function loadTopPlaylist() {
    var topSection = document.getElementById('topPlaylistSection');
    if (!topSection) return;
    request('/api/playlist/top', 'GET', null, function(res) {
        if (res.code === 200 && res.data) {
            var p = res.data;
            topSection.innerHTML = `
                <div class="top-playlist-card" onclick="openDetail(${p.playlistId})">
                    <span class="top-badge">🏆 本月最受欢迎</span>
                    <h3>${escapeHtml(p.title)}</h3>
                    <div class="top-meta">
                        <span>👤 ${escapeHtml(p.userName || '匿名')}</span>
                        <span>❤️ ${p.likeCount || 0}</span>
                        <span>⭐ ${p.collectCount || 0}</span>
                        <span>💬 ${p.commentCount || 0}</span>
                    </div>
                </div>
            `;
        } else {
            topSection.innerHTML = '';
        }
    });
}

// 加载歌单列表
function loadPlaylistList() {
    var container = document.getElementById('playlistForumList');
    if (!container) return;
    var url = `/api/playlist/list?page=${currentPage}&pageSize=${pageSize}`;
    if (currentTagId) url += `&tagId=${currentTagId}`;

    isLoading = true;
    container.innerHTML = '<div class="loading-hint">🎵 加载中...</div>';

    request(url, 'GET', null, function(res) {
        isLoading = false;
        if (res.code === 200 && res.data && res.data.list && res.data.list.length > 0) {
            renderPlaylistList(res.data.list);
            hasMore = res.data.list.length === pageSize;
            var loadMoreBtn = document.getElementById('loadMoreBtn');
            var noMoreHint = document.getElementById('noMoreHint');
            if (loadMoreBtn) loadMoreBtn.style.display = hasMore ? 'block' : 'none';
            if (noMoreHint) noMoreHint.style.display = hasMore ? 'none' : 'block';
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🎵</div>
                    <p>还没有歌单</p>
                    <p style="font-size:14px;color:#bbb;">点击右下角按钮，分享你喜欢的音乐吧~</p>
                </div>
            `;
            hasMore = false;
        }
    });
}

// 渲染歌单列表
function renderPlaylistList(list) {
    var container = document.getElementById('playlistForumList');
    if (!container) return;
    if (currentPage === 1) {
        container.innerHTML = '';
    }

    list.forEach(function(item) {
        var tagColor = item.tagColor || '#FFD700';
        var platformText = item.platform ? `📻 ${escapeHtml(item.platform)}` : '';

        var cardHtml = `
            <div class="playlist-forum-card" onclick="openDetail(${item.playlistId})">
                <div class="forum-card-header">
                    <span class="forum-tag" style="background:${tagColor}">${escapeHtml(item.tagName || '音乐')}</span>
                    <span class="forum-time">📅 ${formatShortDate(item.createTime)}</span>
                </div>
                <div class="forum-title">${escapeHtml(item.title)}</div>
                <div class="forum-preview">${platformText} · ${item.songCount || 0}首歌曲</div>
                <div class="forum-footer">
                    <div class="forum-stats">
                        <span class="stat-item" onclick="event.stopPropagation(); likePlaylist(${item.playlistId})">❤️ ${item.likeCount || 0}</span>
                        <span class="stat-item" onclick="event.stopPropagation(); collectPlaylist(${item.playlistId})">⭐ ${item.collectCount || 0}</span>
                        <span class="stat-item" onclick="event.stopPropagation()">💬 ${item.commentCount || 0}</span>
                    </div>
                    <div class="forum-user">👤 ${escapeHtml(item.userName || '匿名')}</div>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

// 加载更多
function loadMorePlaylists() {
    if (isLoading || !hasMore) return;
    currentPage++;
    var url = `/api/playlist/list?page=${currentPage}&pageSize=${pageSize}`;
    if (currentTagId) url += `&tagId=${currentTagId}`;

    isLoading = true;
    var loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';

    request(url, 'GET', null, function(res) {
        isLoading = false;
        if (res.code === 200 && res.data && res.data.list && res.data.list.length > 0) {
            renderPlaylistList(res.data.list);
            hasMore = res.data.list.length === pageSize;
            if (loadMoreBtn) loadMoreBtn.style.display = hasMore ? 'block' : 'none';
            var noMoreHint = document.getElementById('noMoreHint');
            if (noMoreHint) noMoreHint.style.display = hasMore ? 'none' : 'block';
        } else {
            hasMore = false;
            var noMoreHint = document.getElementById('noMoreHint');
            if (noMoreHint) noMoreHint.style.display = 'block';
        }
    });
}

// 无限滚动
function initInfiniteScroll() {
    window.addEventListener('scroll', function() {
        var scrollHeight = document.documentElement.scrollHeight;
        var scrollTop = window.scrollY || document.documentElement.scrollTop;
        var clientHeight = document.documentElement.clientHeight;

        if (scrollTop + clientHeight >= scrollHeight - 200 && !isLoading && hasMore && currentPage > 0) {
            loadMorePlaylists();
        }
    });
}

// 打开歌单详情
function openDetail(playlistId) {
    // 确保弹窗存在
    if (!document.getElementById('playlistDetailModal')) {
        var modalHTML = '<div id="playlistDetailModal" class="modal-overlay" style="display:none;" onclick="closePlaylistDetailModal()">' +
            '<div class="modal-content detail-modal-content" onclick="event.stopPropagation()" style="width:90%;max-width:800px;max-height:85vh;overflow-y:auto;padding:30px;border-radius:15px;background:var(--card-bg);">' +
            '<span class="modal-close" onclick="closePlaylistDetailModal()" style="font-size:36px;top:10px;right:15px;">×</span>' +
            '<div id="playlistDetailContent"></div>' +
            '</div></div>';
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    var contentEl = document.getElementById('playlistDetailContent');
    var modal = document.getElementById('playlistDetailModal');
    if (contentEl) contentEl.innerHTML = '<p style="text-align:center;color:#999;padding:50px;font-size:16px;">加载中...</p>';
    if (modal) modal.style.display = 'flex';

    request('/api/playlist/detail/' + playlistId, 'GET', null, function(res) {
        if (res.code === 200) {
            var p = res.data.playlist;
            var songs = res.data.songs;
            var comments = res.data.comments;

            var html = `
                <div class="detail-header">
                   <img src="${p.coverImg || '/images/default-cover.png'}" class="detail-cover" onerror="this.style.display='none'; this.insertAdjacentHTML('afterend', '<div style=\\'width:150px;height:150px;border-radius:12px;background:linear-gradient(135deg,' + (p.tagColor || '#667eea') + ',#764ba2);display:flex;align-items:center;justify-content:center;font-size:60px;\\'>🎵</div>');">
                   <div class="detail-info">
                        <span class="forum-tag" style="background:${p.tagColor || '#FFD700'}">${escapeHtml(p.tagName || '音乐')}</span>
                        <div class="detail-title">${escapeHtml(p.title)}</div>
                        <div class="detail-meta">👤 ${escapeHtml(p.userName || '匿名')} · ${escapeHtml(p.platform || '')} · ${formatFullDate(p.createTime)}</div>
                        <div class="detail-stats">
                            <span class="stat-item" onclick="likePlaylist(${p.playlistId})">❤️ ${p.likeCount || 0}</span>
                            <span class="stat-item" onclick="collectPlaylist(${p.playlistId})">⭐ ${p.collectCount || 0}</span>
                            <span class="stat-item" onclick="sharePlaylist()">↗️ 分享</span>
                        </div>
                    </div>
                </div>
                <div class="song-list">
                    <h4>🎵 歌曲列表</h4>
                    ${renderSongs(songs)}
                </div>
                <div>
                    <h4>💬 评论 (${comments ? comments.length : 0})</h4>
                    ${renderComments(comments)}
                </div>
                <div class="comment-input-area">
                    <textarea id="detailComment" placeholder="写下你的评论..."></textarea>
                    <button onclick="submitComment(${p.playlistId})">发布</button>
                </div>
            `;
            if (contentEl) contentEl.innerHTML = html;
            if (modal) modal.style.display = 'flex';
        }
    });
}

// 渲染歌曲列表
function renderSongs(songs) {
    if (!songs || songs.length === 0) {
        return '<p style="color:#999; padding:15px;">暂无歌曲</p>';
    }
    var html = '';
    songs.forEach(function(song, index) {
        html += `
            <div class="song-item">
                <span>${index + 1}</span>
                <span>${escapeHtml(song.songName)}</span>
                <span style="color:#999;">${escapeHtml(song.singer)}</span>
            </div>
        `;
    });
    return html;
}

// 渲染评论列表
function renderComments(comments) {
    if (!comments || comments.length === 0) {
        return '<p style="color:#999; padding:15px;">暂无评论，快来抢沙发~</p>';
    }
    var html = '';
    comments.forEach(function(comment) {
        html += `
            <div class="comment-item">
                <span class="comment-user">${escapeHtml(comment.userName || '用户')}</span>
                <span class="comment-time">${formatFullDate(comment.createTime)}</span>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
            </div>
        `;
    });
    return html;
}

// 关闭详情弹窗
function closePlaylistDetailModal() {
    var modal = document.getElementById('playlistDetailModal');
    if (modal) modal.style.display = 'none';
}

// 点赞歌单
function likePlaylist(playlistId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/playlist/like', 'POST', {playlistId: playlistId}, function(res) {
        if (res.code === 200) {
            showToast(res.data);
            if (document.getElementById('playlistForumList')) loadPlaylistList();
            if (document.getElementById('topPlaylistSection')) loadTopPlaylist();
            openDetail(playlistId);
        }
    });
}

// 收藏歌单
function collectPlaylist(playlistId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/playlist/collect', 'POST', {playlistId: playlistId}, function(res) {
        if (res.code === 200) {
            showToast(res.data);
            if (document.getElementById('playlistForumList')) loadPlaylistList();
            if (document.getElementById('topPlaylistSection')) loadTopPlaylist();
            openDetail(playlistId);
        }
    });
}

// 分享歌单
function sharePlaylist() {
    var url = window.location.href;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url);
        showToast('📋 链接已复制');
    } else {
        prompt('复制以下链接分享：', url);
    }
}

// 提交评论
function submitComment(playlistId) {
    if (!getToken()) { showLoginModal(); return; }
    var commentInput = document.getElementById('detailComment');
    if (!commentInput) return;
    var content = commentInput.value.trim();
    if (!content) {
        showToast('请输入评论内容');
        return;
    }
    request('/api/playlist/comment', 'POST', {playlistId: playlistId, content: content}, function(res) {
        if (res.code === 200) {
            showToast('评论成功');
            openDetail(playlistId);
        } else {
            alert(res.msg);
        }
    });
}

// ========== 上传歌单相关 ==========
function showUploadPlaylistModal() {
    if (!getToken()) { showLoginModal(); return; }
    var modal = document.getElementById('uploadPlaylistModal');
    if (modal) modal.style.display = 'flex';
}

function closeUploadPlaylistModal() {
    var modal = document.getElementById('uploadPlaylistModal');
    if (modal) modal.style.display = 'none';
    var titleEl = document.getElementById('uploadPlaylistTitle');
    var tagEl = document.getElementById('uploadPlaylistTag');
    var platformEl = document.getElementById('uploadPlaylistPlatform');
    var coverEl = document.getElementById('uploadCoverPreview');
    var songListEl = document.getElementById('uploadPlaylistSongList');
    if (titleEl) titleEl.value = '';
    if (tagEl) tagEl.value = '';
    if (platformEl) platformEl.value = '';
    if (coverEl) coverEl.src = '/images/default-cover.png';
    window._uploadCoverBase64 = null;
    if (songListEl) {
        songListEl.innerHTML = `
            <div class="song-row">
                <input type="text" placeholder="歌曲名" class="song-name-input">
                <input type="text" placeholder="歌手" class="singer-input">
                <button class="remove-song-btn" onclick="this.parentElement.remove()" style="display: none;">×</button>
            </div>
        `;
    }
}

function addUploadSongRow() {
    var songListEl = document.getElementById('uploadPlaylistSongList');
    if (!songListEl) return;
    var div = document.createElement('div');
    div.className = 'song-row';
    div.innerHTML = `
        <input type="text" placeholder="歌曲名" class="song-name-input">
        <input type="text" placeholder="歌手" class="singer-input">
        <button class="remove-song-btn" onclick="this.parentElement.remove()">×</button>
    `;
    songListEl.appendChild(div);
}

function previewUploadCover(input) {
    var file = input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
        var coverEl = document.getElementById('uploadCoverPreview');
        if (coverEl) coverEl.src = e.target.result;
        window._uploadCoverBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
}

function submitUploadPlaylist() {
    var titleEl = document.getElementById('uploadPlaylistTitle');
    var tagEl = document.getElementById('uploadPlaylistTag');
    var platformEl = document.getElementById('uploadPlaylistPlatform');
    if (!titleEl || !tagEl || !platformEl) return;

    var title = titleEl.value.trim();
    var tagId = tagEl.value;
    var platform = platformEl.value.trim();

    if (!title || title.length < 2 || title.length > 50) {
        alert('歌单名称需要2-50字');
        return;
    }
    if (!tagId) {
        alert('请选择情绪标签');
        return;
    }
    if (!platform) {
        alert('请输入收听平台');
        return;
    }

    var songs = [];
    var songRows = document.querySelectorAll('#uploadPlaylistSongList .song-row');
    songRows.forEach(function(row) {
        var nameInput = row.querySelector('.song-name-input');
        var singerInput = row.querySelector('.singer-input');
        if (nameInput && nameInput.value.trim()) {
            songs.push({
                songName: nameInput.value.trim(),
                singer: singerInput ? singerInput.value.trim() : ''
            });
        }
    });

    if (songs.length === 0) {
        alert('请至少添加一首歌曲');
        return;
    }

    request('/api/playlist/upload', 'POST', {
        title: title,
        tagId: parseInt(tagId),
        platform: platform,
        coverImg: window._uploadCoverBase64 || null,
        songs: songs
    }, function(res) {
        if (res.code === 200) {
            alert('歌单上传成功！');
            closeUploadPlaylistModal();
            currentPage = 1;
            loadPlaylistList();
            loadTopPlaylist();
        } else {
            alert(res.msg);
        }
    });
}

// ========== 工具函数 ==========
function formatShortDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return (d.getMonth() + 1) + '-' + d.getDate();
}

function formatFullDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message) {
    var existingToast = document.querySelector('.custom-toast');
    if (existingToast) existingToast.remove();

    var toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.textContent = message;
    toast.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.8);color:white;padding:10px 25px;border-radius:30px;font-size:14px;z-index:10000;white-space:nowrap;';
    document.body.appendChild(toast);
    setTimeout(function() {
        toast.style.opacity = '0';
        setTimeout(function() {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    }, 2000);
}

// ========== 全局歌单详情弹窗（供收藏下拉、首页复用） ==========
function viewPlaylistCollect(playlistId) {
    var dropdown = document.getElementById('collectDropdown');
    if (dropdown) dropdown.style.display = 'none';
    openDetail(playlistId);
}

// ========== 音乐播放器 ==========
var musicTab = 'playlists';
var musicShowCount = 10;
var allPlaylists = [];
var allSongs = [];
var searchResult = null;
var isSearchMode = false;

function showMusicPlayer() {
    document.getElementById('musicPlayerModal').style.display = 'flex';
    isSearchMode = false;
    musicShowCount = 10;
    document.getElementById('musicBackBtn').style.display = 'none';
    document.getElementById('musicTabBar').style.display = 'flex';
    document.getElementById('musicMoreBtn').style.display = 'none';
    document.getElementById('playlistDetailPanel').style.display = 'none';
    document.getElementById('musicContent').parentElement.style.display = 'block';
    switchMusicTab('playlists');
}

function closeMusicPlayer() {
    document.getElementById('musicPlayerModal').style.display = 'none';
}

function switchMusicTab(tab) {
    musicTab = tab;
    document.querySelectorAll('.music-tab').forEach(function(t) { t.classList.remove('active'); });
    if (tab === 'playlists') {
        document.querySelector('.music-tab:nth-child(1)').classList.add('active');
    } else {
        document.querySelector('.music-tab:nth-child(2)').classList.add('active');
    }

    if (isSearchMode && searchResult) {
        renderSearchResults();
    } else {
        loadMusicData(tab);
    }
}

function loadMusicData(tab) {
    var container = document.getElementById('musicContent');
    container.innerHTML = '<p style="color:#999;text-align:center;">加载中...</p>';
    var url = tab === 'playlists' ? '/api/music/hot/playlists' : '/api/music/hot/songs';

    fetch(url).then(r => r.json()).then(d => {
        if (d.code === 200 && d.data) {
            if (tab === 'playlists') {
                allPlaylists = d.data;
                renderMusicList(allPlaylists.slice(0, musicShowCount), 'playlists');
            } else {
                allSongs = d.data;
                renderMusicList(allSongs.slice(0, musicShowCount), 'songs');
            }
            document.getElementById('musicMoreBtn').style.display =
                (tab === 'playlists' ? allPlaylists.length : allSongs.length) > musicShowCount ? 'block' : 'none';
        }
    });
}

function renderMusicList(list, type) {
    var container = document.getElementById('musicContent');
    if (list.length === 0) {
        container.innerHTML = '<p style="color:#999;text-align:center;padding:30px;">暂无数据</p>';
        return;
    }
    if (type === 'playlists') {
        container.innerHTML = list.map(function(item, i) {
            var rank = i + 1;
            var rankEmoji = rank <= 3 ? ['🥇','🥈','🥉'][rank-1] : rank;
            return '<div class="song-item-music" onclick="openPlaylistSongs(' + item.playlistId + ')">' +
                '<div style="font-size:20px;width:30px;text-align:center;flex-shrink:0;">' + rankEmoji + '</div>' +
                '<div style="flex:1;"><div style="font-weight:bold;">' + item.title + '</div>' +
                '<div style="font-size:12px;color:#999;">👤 ' + (item.userName || '匿名') + ' · ' + (item.platform || '') + '</div></div>' +
                '<div style="font-size:12px;color:#999;">🔍' + (item.searchCount || 0) + '</div></div>';
        }).join('');
    } else {
        container.innerHTML = list.map(function(item, i) {
            var rank = i + 1;
            var rankEmoji = rank <= 3 ? ['🥇','🥈','🥉'][rank-1] : rank;
            return '<div class="song-item-music" onclick="playSong(\'' + escapeJs(item.songName) + '\', \'' + escapeJs(item.singer) + '\')">' +
                '<div style="font-size:20px;width:30px;text-align:center;flex-shrink:0;">' + rankEmoji + '</div>' +
                '<div style="flex:1;"><div style="font-weight:bold;">' + item.songName + '</div>' +
                '<div style="font-size:12px;color:#999;">' + item.singer + ' · ' + item.playlistTitle + '</div></div>' +
                '<div style="font-size:12px;color:#999;">🔥' + (item.hotScore || 0) + '</div></div>';
        }).join('');
    }
}

function showMoreMusic() {
    musicShowCount = 100;
    // 显示返回前10按钮
    document.getElementById('musicBackBtn').style.display = 'block';
    document.getElementById('musicBackBtn').querySelector('button').textContent = '返回';
    // 覆盖返回按钮的点击事件
    document.getElementById('musicBackBtn').querySelector('button').onclick = function() {
        musicShowCount = 10;
        document.getElementById('musicBackBtn').style.display = 'none';
        if (isSearchMode && searchResult) {
            renderSearchResults();
        } else {
            var list = musicTab === 'playlists' ? allPlaylists : allSongs;
            renderMusicList(list.slice(0, 10), musicTab);
        }
        document.getElementById('musicMoreBtn').style.display =
            (musicTab === 'playlists' ? allPlaylists.length : allSongs.length) > 10 ? 'block' : 'none';
    };

    if (isSearchMode && searchResult) {
        renderSearchResults();
    } else {
        var list = musicTab === 'playlists' ? allPlaylists : allSongs;
        renderMusicList(list, musicTab);
    }
    document.getElementById('musicMoreBtn').style.display = 'none';
}

function openPlaylistSongs(playlistId) {
    document.getElementById('musicBackBtn').style.display = 'none';
    document.getElementById('musicTabBar').style.display = 'none';
    document.getElementById('musicMoreBtn').style.display = 'none';
    document.getElementById('musicContent').style.display = 'none';
    document.getElementById('playlistDetailPanel').style.display = 'block';

    var panel = document.getElementById('playlistDetailSongs');
    panel.innerHTML = '<p style="color:#999;text-align:center;">加载中...</p>';

    fetch('/api/music/playlist/' + playlistId + '/songs')
        .then(r => r.json())
        .then(d => {
            if (d.code === 200 && d.data) {
                document.getElementById('playlistDetailTitle').textContent = '🎵 ' + (d.data.playlist ? d.data.playlist.title : '歌单');
                var songs = d.data.songs || [];
                if (songs.length === 0) {
                    panel.innerHTML = '<p style="color:#999;text-align:center;padding:20px;">暂无歌曲</p>';
                } else {
                    panel.innerHTML = songs.map(function(s) {
                        return '<div class="song-item-music" onclick="playSong(\'' + escapeJs(s.songName) + '\', \'' + escapeJs(s.singer) + '\')">' +
                            '<div style="flex:1;"><div style="font-weight:bold;">' + s.songName + '</div>' +
                            '<div style="font-size:12px;color:#999;">' + s.singer + '</div></div>' +
                            '<div style="color:var(--primary-color);">▶</div></div>';
                    }).join('');
                }
            }
        });
}

function closePlaylistDetail() {
    document.getElementById('playlistDetailPanel').style.display = 'none';
    document.getElementById('musicContent').style.display = 'block';
    document.getElementById('musicTabBar').style.display = 'flex';
    document.getElementById('musicMoreBtn').style.display = 'block';
}

function closePlaylistDetail() {
    document.getElementById('playlistDetailPanel').style.display = 'none';
    document.getElementById('musicTabBar').style.display = 'flex';
    document.getElementById('musicContent').parentElement.style.display = 'block';
    document.getElementById('musicMoreBtn').style.display =
        (musicTab === 'playlists' ? allPlaylists.length : allSongs.length) > musicShowCount ? 'block' : 'none';
}

function searchMusic() {
    var keyword = document.getElementById('musicSearchInput').value.trim();
    if (!keyword) {
        isSearchMode = false;
        document.getElementById('musicBackBtn').style.display = 'none';
        document.getElementById('musicTabBar').style.display = 'flex';
        musicShowCount = 10;
        loadMusicData(musicTab);
        return;
    }
    isSearchMode = true;
    document.getElementById('musicBackBtn').style.display = 'block';
    document.getElementById('musicTabBar').style.display = 'none';
    document.getElementById('musicMoreBtn').style.display = 'none';
    document.getElementById('playlistDetailPanel').style.display = 'none';
    document.getElementById('musicContent').parentElement.style.display = 'block';

    var container = document.getElementById('musicContent');
    container.innerHTML = '<p style="color:#999;text-align:center;">搜索中...</p>';

    fetch('/api/music/search?keyword=' + encodeURIComponent(keyword))
        .then(r => r.json())
        .then(d => {
            if (d.code === 200 && d.data) {
                searchResult = d.data;
                renderSearchResults();
            }
        });
}

function renderSearchResults() {
    var container = document.getElementById('musicContent');
    var playlists = (searchResult && searchResult.playlists) || [];
    var songs = (searchResult && searchResult.songs) || [];
    var showPlaylists = playlists.slice(0, musicShowCount);
    var showSongs = songs.slice(0, musicShowCount);
    var total = playlists.length + songs.length;

    if (total === 0) {
        container.innerHTML = '<p style="color:#999;text-align:center;padding:30px;">未找到相关内容</p>';
        return;
    }

    var html = '';
    if (showPlaylists.length > 0) {
        html += '<div style="font-weight:bold;margin-bottom:8px;color:var(--text-color);">📋 歌单</div>';
        showPlaylists.forEach(function(item) {
            html += '<div class="song-item-music" onclick="openPlaylistSongs(' + item.playlistId + ')">' +
                '<div style="flex:1;"><div style="font-weight:bold;">' + item.title + '</div>' +
                '<div style="font-size:12px;color:#999;">👤 ' + (item.userName || '匿名') + '</div></div>' +
                '<div style="color:var(--primary-color);">📋</div></div>';
        });
    }
    if (showSongs.length > 0) {
        html += '<div style="font-weight:bold;margin:12px 0 8px;color:var(--text-color);">🎶 歌曲</div>';
        showSongs.forEach(function(item) {
            html += '<div class="song-item-music" onclick="playSong(\'' + escapeJs(item.songName) + '\', \'' + escapeJs(item.singer) + '\')">' +
                '<div style="flex:1;"><div style="font-weight:bold;">' + item.songName + '</div>' +
                '<div style="font-size:12px;color:#999;">' + item.singer + ' · ' + item.playlistTitle + '</div></div>' +
                '<div style="color:var(--primary-color);">▶</div></div>';
        });
    }
    if (total > musicShowCount) {
        html += '<div style="text-align:center;margin-top:10px;">' +
            '<button onclick="showMoreMusic()" style="padding:8px 20px;border:1px solid var(--primary-color);border-radius:20px;background:transparent;color:var(--primary-color);cursor:pointer;">查看更多（共' + total + '条）</button></div>';
    }
    container.innerHTML = html;
}

function goBackToHot() {
    isSearchMode = false;
    musicShowCount = 10;
    document.getElementById('musicSearchInput').value = '';
    document.getElementById('musicBackBtn').style.display = 'none';
    document.getElementById('musicTabBar').style.display = 'flex';
    document.getElementById('playlistDetailPanel').style.display = 'none';
    document.getElementById('musicContent').parentElement.style.display = 'block';
    document.getElementById('musicMoreBtn').style.display = 'block';
    loadMusicData(musicTab);
}

function playSong(name, singer) {
    closeMusicPlayer();
    var query = encodeURIComponent(name + ' ' + singer);
    window.open('https://www.kugou.com/yy/html/search.html#searchType=song&searchKeyWord=' + query, '_blank');
}

function escapeJs(str) {
    return (str || '').replace(/'/g, "\\'").replace(/"/g, '\\"');
}
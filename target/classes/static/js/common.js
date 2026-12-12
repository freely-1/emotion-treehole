// A任务：全局公共JavaScript
// Token操作
function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function removeToken() {
    localStorage.removeItem('token');
}

// 主题操作
function getTheme() {
    return localStorage.getItem('theme') || 'light';
}

function setTheme(theme) {
    localStorage.setItem('theme', theme);
    document.body.className = theme + '-theme';

    var lightCheck = document.getElementById('themeLightCheck');
    var darkCheck = document.getElementById('themeDarkCheck');
    if (lightCheck && darkCheck) {
        if (theme === 'light') {
            lightCheck.textContent = '●';
            darkCheck.textContent = '○';
        } else {
            lightCheck.textContent = '○';
            darkCheck.textContent = '●';
        }
    }
}

// 通用请求函数
function request(url, method, data, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    var token = getToken();
    if (token) {
        xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    }

    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                var res = JSON.parse(xhr.responseText);
                if (callback) callback(res);
            } else if (xhr.status === 401) {
                showLoginModal();
            } else if (xhr.status === 403) {
                alert('无权限访问');
            }
        }
    };

    xhr.send(data ? JSON.stringify(data) : null);
}

// ==================== 登录弹窗 ====================
var loginMode = 'password';

function showLoginModal() {
    // 先关闭其他所有弹窗
    var allModals = document.querySelectorAll('.modal-overlay');
    allModals.forEach(function(modal) {
        if (modal.id !== 'loginModal') {
            modal.style.display = 'none';
        }
    });

    // 关闭下拉菜单
    var collectDropdown = document.getElementById('collectDropdown');
    if (collectDropdown) collectDropdown.style.display = 'none';
    var userDropdown = document.getElementById('userDropdown');
    if (userDropdown) userDropdown.style.display = 'none';

    // 重置为密码登录模式
    loginMode = 'password';
    var loginForm = document.getElementById('loginForm');
    var codeForm = document.getElementById('codeForm');
    if (loginForm) loginForm.style.display = 'block';
    if (codeForm) codeForm.style.display = 'none';

    // 清空输入框
    var loginPhone = document.getElementById('loginPhone');
    var loginPassword = document.getElementById('loginPassword');
    if (loginPhone) loginPhone.value = '';
    if (loginPassword) loginPassword.value = '';

    // 显示登录弹窗
    var modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'flex';
}

function closeLoginModal() {
    var modal = document.getElementById('loginModal');
    if (modal) modal.style.display = 'none';
}

function toggleLoginMode() {
    var loginForm = document.getElementById('loginForm');
    var codeForm = document.getElementById('codeForm');
    if (!loginForm || !codeForm) return;

    if (loginMode === 'password') {
        loginMode = 'code';
        loginForm.style.display = 'none';
        codeForm.style.display = 'block';
    } else {
        loginMode = 'password';
        loginForm.style.display = 'block';
        codeForm.style.display = 'none';
    }
}

// ========== 修改开始：三个登录函数 ==========

function doLogin() {
    var phoneEl = document.getElementById('loginPhone');
    var passwordEl = document.getElementById('loginPassword');
    if (!phoneEl || !passwordEl) return;

    var phone = phoneEl.value.trim();
    var password = passwordEl.value;

    if (!phone || phone.length !== 11) {
        alert('请输入正确的手机号');
        return;
    }
    if (!password || password.length < 6) {
        alert('密码至少6位');
        return;
    }

    fetch('/api/user/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone: phone, password: password})
    })
        .then(r => r.json())
        .then(res => {
            if (res.code === 200) {
                localStorage.setItem('token', res.data.token);
                closeLoginModal();
                if (res.data.role === 1) {
                    window.location.href = '/admin/dashboard';
                } else {
                    window.location.reload();
                }
            } else {
                alert(res.msg);
            }
        });
}

function doRegister() {
    var phoneEl = document.getElementById('loginPhone');
    var passwordEl = document.getElementById('loginPassword');
    if (!phoneEl || !passwordEl) return;

    var phone = phoneEl.value.trim();
    var password = passwordEl.value;

    if (!phone || phone.length !== 11) { alert('请输入正确的手机号'); return; }
    if (!password || password.length < 6) { alert('密码至少6位'); return; }

    fetch('/api/user/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone: phone, password: password})
    })
        .then(r => r.json())
        .then(res => {
            if (res.code === 200) {
                fetch('/api/user/login', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({phone: phone, password: password})
                })
                    .then(r => r.json())
                    .then(loginRes => {
                        if (loginRes.code === 200) {
                            localStorage.setItem('token', loginRes.data.token);
                            closeLoginModal();
                            if (loginRes.data.role === 1) {
                                window.location.href = '/admin/dashboard';
                            } else {
                                window.location.reload();
                            }
                        }
                    });
            } else {
                alert(res.msg);
            }
        });
}

function doCodeLogin() {
    var phoneEl = document.getElementById('codePhone');
    var codeEl = document.getElementById('codeInput');
    if (!phoneEl || !codeEl) return;

    var phone = phoneEl.value.trim();
    var code = codeEl.value.trim();
    if (!phone || !code) { alert('请输入手机号和验证码'); return; }

    fetch('/api/user/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone: phone, code: code})
    })
        .then(r => r.json())
        .then(res => {
            if (res.code === 200) {
                localStorage.setItem('token', res.data.token);
                closeLoginModal();
                if (res.data.role === 1) {
                    window.location.href = '/admin/dashboard';
                } else {
                    window.location.reload();
                }
            } else {
                alert(res.msg);
            }
        });
}

// ========== 修改结束 ==========

function sendCode() {
    var btn = document.getElementById('sendCodeBtn');
    if (!btn) return;

    var seconds = 60;
    btn.disabled = true;

    var timer = setInterval(function() {
        seconds--;
        btn.textContent = seconds + 's后重试';
        if (seconds <= 0) {
            clearInterval(timer);
            btn.textContent = '获取验证码';
            btn.disabled = false;
        }
    }, 1000);

    alert('验证码已发送（模拟验证码：123456）');
}

// 重置登录模式（默认密码登录）
function resetLoginMode() {
    var loginForm = document.getElementById('loginForm');
    var codeForm = document.getElementById('codeForm');
    if (loginForm) loginForm.style.display = 'block';
    if (codeForm) codeForm.style.display = 'none';

    // 清空输入框
    var loginPhone = document.getElementById('loginPhone');
    var loginPassword = document.getElementById('loginPassword');
    var codePhone = document.getElementById('codePhone');
    var codeInput = document.getElementById('codeInput');
    if (loginPhone) loginPhone.value = '';
    if (loginPassword) loginPassword.value = '';
    if (codePhone) codePhone.value = '';
    if (codeInput) codeInput.value = '';

    // 重置登录模式变量
    if (typeof loginMode !== 'undefined') {
        loginMode = 'password';
    }
}

// ==================== 发布弹窗 ====================
function showPublishModal() {
    if (!getToken()) {
        showLoginModal();
        return;
    }
    var modal = document.getElementById('publishModal');
    if (modal) {
        modal.style.display = 'flex';
        switchPublishTab('treehole');
        var titleInput = document.getElementById('publishTreeholeTitle');
        var contentInput = document.getElementById('publishTreeholeContent');
        var charCount = document.getElementById('publishCharCount');
        var titleCharCount = document.getElementById('publishTitleCharCount');
        var anonymousCheck = document.getElementById('publishAnonymous');

        if (titleInput) titleInput.value = '';
        if (contentInput) contentInput.value = '';
        if (charCount) charCount.textContent = '0';
        if (titleCharCount) titleCharCount.textContent = '0/20';
        if (anonymousCheck) anonymousCheck.checked = false;

        setTimeout(function() {
            loadPublishTags();
        }, 200);
    }
}

function closePublishModal() {
    var modal = document.getElementById('publishModal');
    if (modal) modal.style.display = 'none';
    var coverPreview = document.getElementById('publishCoverPreview');
    if (coverPreview) coverPreview.src = '/images/default-cover.png';
    window._publishCoverBase64 = null;
}

function switchPublishTab(tab) {
    document.querySelectorAll('.publish-tab').forEach(function(t) {
        t.classList.remove('active');
    });
    var activeTab = document.querySelector('.publish-tab[data-tab="' + tab + '"]');
    if (activeTab) activeTab.classList.add('active');

    document.querySelectorAll('.publish-panel').forEach(function(p) {
        p.classList.remove('active');
        p.style.display = 'none';
    });

    var panelId = tab === 'treehole' ? 'publishPanelTreehole' : 'publishPanelPlaylist';
    var panel = document.getElementById(panelId);
    if (panel) {
        panel.classList.add('active');
        panel.style.display = 'block';
    }
}

function loadPublishTags() {
    request('/api/emotionTag/list', 'GET', null, function(res) {
        if (res.code === 200 && res.data) {
            var tagsHTML = '';
            res.data.forEach(function(tag, index) {
                tagsHTML += '<span class="publish-tag-item ' + (index === 0 ? 'selected' : '') + '" data-tag="' + tag.tagId + '" style="background:' + tag.color + '20;color:' + tag.color + ';border:1px solid ' + tag.color + ';padding:6px 14px;border-radius:16px;cursor:pointer;font-size:14px;" onclick="selectPublishTag(this)">' + tag.tagName + '</span>';
            });
            var t1 = document.getElementById('publishTags');
            var t2 = document.getElementById('publishPlaylistTags');
            if (t1) t1.innerHTML = tagsHTML;
            if (t2) t2.innerHTML = tagsHTML;
        }
    });
}

function selectPublishTag(el) {
    var parent = el.parentElement;
    parent.querySelectorAll('.publish-tag-item').forEach(function(item) {
        item.classList.remove('selected');
        item.style.boxShadow = 'none';
        item.style.transform = 'scale(1)';
    });
    el.classList.add('selected');
    el.style.boxShadow = '0 0 0 3px rgba(74, 144, 226, 0.4)';
    el.style.transform = 'scale(1.05)';
}

function getSelectedPublishTag(containerId) {
    var selected = document.querySelector('#' + containerId + ' .publish-tag-item.selected');
    return selected ? parseInt(selected.dataset.tag) : null;
}

function addPublishSongRow() {
    var container = document.getElementById('publishSongList');
    if (!container) return;
    var row = document.createElement('div');
    row.className = 'publish-song-row';
    row.innerHTML = '<input type="text" placeholder="歌曲名"><input type="text" placeholder="歌手"><button onclick="this.parentElement.remove()" style="background:#e74c3c;color:white;border:none;padding:6px 10px;border-radius:4px;cursor:pointer;">×</button>';
    container.appendChild(row);
}

function previewPublishCover(input) {
    var file = input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('publishCoverPreview').src = e.target.result;
        window._publishCoverBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
}

function submitPublishTreehole() {
    if (!getToken()) { showLoginModal(); return; }
    var titleInput = document.getElementById('publishTreeholeTitle');
    var title = titleInput ? titleInput.value.trim() : '';
    if (!title) { alert('请输入标题'); return; }
    if (title.length > 20) { alert('标题最多20字'); return; }
    var tagId = getSelectedPublishTag('publishTags');
    if (!tagId) { alert('请选择情绪标签'); return; }
    var contentInput = document.getElementById('publishTreeholeContent');
    var content = contentInput ? contentInput.value.trim() : '';
    if (content.length < 10) { alert('内容至少10字'); return; }
    var isAnonymous = document.getElementById('publishAnonymous') ? (document.getElementById('publishAnonymous').checked ? 1 : 0) : 0;
    request('/api/treehole/publish', 'POST', { title: title, tagId: tagId, content: content, isAnonymous: isAnonymous }, function(res) {
        if (res.code === 200) {
            alert('发布成功！');
            closePublishModal();
            if (typeof loadTreeholes === 'function') loadTreeholes();
            if (typeof loadHomeData === 'function') loadHomeData();
        } else { alert(res.msg); }
    });
}

function submitPublishPlaylist() {
    if (!getToken()) { showLoginModal(); return; }
    var tagId = getSelectedPublishTag('publishPlaylistTags');
    if (!tagId) { alert('请选择情绪标签'); return; }
    var title = document.getElementById('publishPlaylistTitle') ? document.getElementById('publishPlaylistTitle').value.trim() : '';
    if (title.length < 2 || title.length > 50) { alert('歌单名称2-50字'); return; }
    var platform = document.getElementById('publishPlaylistPlatform') ? document.getElementById('publishPlaylistPlatform').value.trim() : '';
    if (!platform) { alert('请输入收听平台'); return; }
    var songs = [];
    var songList = document.getElementById('publishSongList');
    if (songList) {
        songList.querySelectorAll('.publish-song-row').forEach(function(row) {
            var inputs = row.querySelectorAll('input');
            if (inputs.length >= 2 && inputs[0].value.trim() && inputs[1].value.trim()) {
                songs.push({songName: inputs[0].value.trim(), singer: inputs[1].value.trim()});
            }
        });
    }
    if (songs.length === 0) { alert('请至少添加一首歌曲'); return; }
    request('/api/playlist/upload', 'POST', {
        title: title,
        tagId: tagId,
        platform: platform,
        coverImg: window._publishCoverBase64 || null,
        songs: songs
    }, function(res) {
        if (res.code === 200) {
            alert('歌单发布成功！');
            closePublishModal();
            if (typeof loadPlaylists === 'function') loadPlaylists();
        } else { alert(res.msg); }
    });
}

// ==================== 收藏下拉 ====================
function toggleCollect() {
    var dropdown = document.getElementById('collectDropdown');
    if (!dropdown) return;
    var isVisible = dropdown.style.display === 'block';
    if (isVisible) {
        dropdown.style.display = 'none';
    } else {
        dropdown.style.display = 'block';
        setTimeout(function() { loadTreeholeCollects(); }, 100);
    }
}

function switchCollectTab(type) {
    document.querySelectorAll('.collect-tabs span').forEach(function(el) { el.classList.remove('active'); });
    document.querySelectorAll('.collect-tabs span').forEach(function(el) {
        if (type === 'treehole' && el.textContent.includes('文案')) el.classList.add('active');
        if (type === 'playlist' && el.textContent.includes('歌单')) el.classList.add('active');
    });

    document.querySelectorAll('.collect-panel').forEach(function(el) { el.classList.remove('active'); });
    var targetPanel = document.getElementById('panel-' + type);
    if (targetPanel) targetPanel.classList.add('active');

    var treeholeBtn = document.getElementById('collectMoreTreehole');
    var playlistBtn = document.getElementById('collectMorePlaylist');
    if (treeholeBtn) treeholeBtn.style.display = (type === 'treehole') ? 'block' : 'none';
    if (playlistBtn) playlistBtn.style.display = (type === 'playlist') ? 'block' : 'none';

    if (type === 'treehole') loadTreeholeCollects();
    else loadPlaylistCollects();
}

function loadTreeholeCollects() {
    if (!getToken()) return;
    var list = document.getElementById('treeholeCollectList');
    if (!list) return;
    list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">加载中...</p>';
    request('/api/collect/list?type=1', 'GET', null, function(res) {
        if (!res || res.code !== 200) { list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">加载失败</p>'; return; }
        if (res.data && res.data.length > 0) {
            var html = '';
            var loaded = 0;
            var total = res.data.length;
            res.data.forEach(function(item) {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', '/api/treehole/detail/' + item.targetId, true);
                var token = getToken();
                if (token) { xhr.setRequestHeader('Authorization', 'Bearer ' + token); }
                xhr.onreadystatechange = function() {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        loaded++;
                        var detail = JSON.parse(xhr.responseText);
                        var title = '无标题';
                        if (detail.code === 200 && detail.data && detail.data.treehole) { title = detail.data.treehole.title || '无标题'; }
                        html += '<div onclick="viewTreeholeCollect(' + item.targetId + ')" style="padding:15px 12px;cursor:pointer;border-bottom:1px solid var(--border-color);"><span style="font-size:28px;margin-right:10px;">📝</span><span style="font-size:22px;">' + escapeHtml(title) + '</span><span style="font-size:16px;color:#999;float:right;">' + formatCollectDate(item.createTime) + '</span></div>';
                        if (loaded === total) { list.innerHTML = html; }
                    }
                };
                xhr.send();
            });
        } else { list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">📭 暂无收藏的文案</p>'; }
    });
}

function loadPlaylistCollects() {
    if (!getToken()) return;
    var list = document.getElementById('playlistCollectList');
    if (!list) return;
    list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">加载中...</p>';
    request('/api/collect/list?type=2', 'GET', null, function(res) {
        if (!res || res.code !== 200) { list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">加载失败</p>'; return; }
        if (res.data && res.data.length > 0) {
            var html = '';
            var loaded = 0;
            var total = res.data.length;
            res.data.forEach(function(item) {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', '/api/playlist/detail/' + item.targetId, true);
                var token = getToken();
                if (token) { xhr.setRequestHeader('Authorization', 'Bearer ' + token); }
                xhr.onreadystatechange = function() {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        loaded++;
                        var detail = JSON.parse(xhr.responseText);
                        var title = '无标题';
                        if (detail.code === 200 && detail.data && detail.data.playlist) { title = detail.data.playlist.title || '无标题'; }
                        html += '<div onclick="viewPlaylistCollect(' + item.targetId + ')" style="padding:15px 12px;cursor:pointer;border-bottom:1px solid var(--border-color);"><span style="font-size:28px;margin-right:10px;">🎵</span><span style="font-size:22px;">' + escapeHtml(title) + '</span><span style="font-size:16px;color:#999;float:right;">' + formatCollectDate(item.createTime) + '</span></div>';
                        if (loaded === total) { list.innerHTML = html; }
                    }
                };
                xhr.send();
            });
        } else { list.innerHTML = '<p style="color:#999;text-align:center;font-size:25px;">📭 暂无收藏的歌单</p>'; }
    });
}

// ==================== 用户菜单 ====================
function toggleUserMenu() {
    var dropdown = document.getElementById('userDropdown');
    if (dropdown) { dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none'; }
}

function logout() {
    request('/api/user/logout', 'POST', {}, function(res) {
        removeToken();
        window.location.reload();
    });
}

function checkLoginStatus() {
    var token = getToken();
    if (token) {
        var notLoginEl = document.getElementById('userNotLogin');
        var loggedInEl = document.getElementById('userLoggedIn');
        if (notLoginEl) notLoginEl.style.display = 'none';
        if (loggedInEl) loggedInEl.style.display = 'block';
        request('/api/user/info', 'GET', null, function(res) {
            if (res.code === 200 && res.data) {
                var user = res.data;
                var avatarEl = document.getElementById('userAvatar');
                if (avatarEl) {
                    var savedAvatar = localStorage.getItem('user_' + user.userId + '_userAvatar');
                    avatarEl.src = savedAvatar || user.avatar || '/images/default-avatar.png';
                }
                var levelEl = document.getElementById('userLevel');
                if (levelEl) levelEl.textContent = 'LV.' + user.level;
                var expFill = document.getElementById('expFill');
                if (expFill) { expFill.style.width = ((user.exp / (user.level * 100)) * 100) + '%'; }
                var onlineEl = document.getElementById('onlineMinutes');
                if (onlineEl) onlineEl.textContent = user.exp || 0;
            }
        });
    } else {
        var notLoginEl = document.getElementById('userNotLogin');
        var loggedInEl = document.getElementById('userLoggedIn');
        if (notLoginEl) notLoginEl.style.display = 'block';
        if (loggedInEl) loggedInEl.style.display = 'none';
    }
}

function startOnlineHeartbeat() {
    setInterval(function() {
        if (getToken()) { request('/api/user/online', 'POST', {minutes: 1}, function(){}); }
    }, 60000);
}

// ==================== 收藏详情弹窗 ====================

var currentCollectHoleId = null;
var currentCollectPlaylistId = null;

function viewTreeholeCollect(holeId) {
    var dropdown = document.getElementById('collectDropdown');
    if (dropdown) dropdown.style.display = 'none';
    ensureTreeholeDetailModalExists();
    currentCollectHoleId = holeId;
    loadTreeholeDetailInModal(holeId);
}

function viewPlaylistCollect(playlistId) {
    var dropdown = document.getElementById('collectDropdown');
    if (dropdown) dropdown.style.display = 'none';
    if (typeof openDetail === 'function') {
        openDetail(playlistId);
    } else {
        window.location.href = '/planet';
    }
}

function ensureTreeholeDetailModalExists() {
    if (document.getElementById('collectTreeholeDetailModal')) return;
    var modalHTML = '<div id="collectTreeholeDetailModal" class="modal-overlay" style="display:none;" onclick="if(event.target===this)closeCollectTreeholeDetail()">' +
        '<div class="modal-content detail-modal" style="width:90%;max-width:722px;height:88%;display:flex;padding:0;overflow:hidden;border-radius:11px;">' +
        '<span class="modal-close" onclick="closeCollectTreeholeDetail()" style="font-size:25px;top:-5px;right:-5px;">×</span>' +
        '<div class="detail-left" id="collectDetailContent" style="width:40%;padding:27px;overflow-y:auto;border-right:1px solid var(--border-color);"></div>' +
        '<div class="detail-right" style="width:60%;display:flex;flex-direction:column;">' +
        '<div class="detail-actions" id="collectDetailActions" style="flex-shrink:0;display:flex;gap:9px;padding:14px;border-bottom:1px solid var(--border-color);"></div>' +
        '<div class="comment-list" id="collectCommentList" style="flex:1;overflow-y:auto;padding:11px;"></div>' +
        '<div class="comment-input" style="flex-shrink:0;padding:14px;border-top:1px solid var(--border-color);display:flex;gap:9px;">' +
        '<textarea id="collectCommentInput" placeholder="发表个人看法..." style="flex:1;height:50px;border:1px solid var(--border-color);border-radius:8px;padding:9px;resize:none;font-size:13px;background:var(--bg-color);color:var(--text-color);"></textarea>' +
        '<button onclick="submitCollectComment()" style="padding:10px 20px;background:var(--primary-color);color:white;border:none;border-radius:8px;cursor:pointer;white-space:nowrap;font-size:13px;font-weight:500;">💬 发布</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function loadTreeholeDetailInModal(holeId) {
    var contentEl = document.getElementById('collectDetailContent');
    var actionsEl = document.getElementById('collectDetailActions');
    var commentListEl = document.getElementById('collectCommentList');
    var modal = document.getElementById('collectTreeholeDetailModal');
    if (contentEl) contentEl.innerHTML = '<p style="text-align:center;color:#999;padding:20px;font-size:14px;">加载中...</p>';
    if (modal) modal.style.display = 'flex';
    request('/api/treehole/detail/' + holeId, 'GET', null, function(res) {
        if (res.code === 200) {
            var treehole = res.data.treehole;
            var comments = res.data.comments;
            var detailHtml = '';
            detailHtml += '<span class="tag-badge" style="background:' + (treehole.tagColor || '#FFD700') + ';font-size:13px;padding:4px 10px;border-radius:9px;color:white;display:inline-block;margin-bottom:6px;">' + (treehole.tagName || '') + '</span>';
            detailHtml += '<p class="detail-time" style="font-size:13px;color:#999;margin:6px 0;">' + (treehole.userName || '匿名用户') + ' · ' + formatCollectFullDate(treehole.createTime) + '</p>';
            detailHtml += '<div class="detail-content" style="font-size:14px;line-height:2.2;margin-top:9px;">' + (treehole.content || '').replace(/\n/g, '<br>') + '</div>';
            if (contentEl) contentEl.innerHTML = detailHtml;
            if (actionsEl) {
                actionsEl.innerHTML =
                    '<button onclick="collectLikeTreehole(' + holeId + ')" style="flex:1;padding:5px;border:1px solid var(--border-color);border-radius:5px;background:var(--card-bg);color:var(--text-color);cursor:pointer;font-size:13px;font-weight:500;">❤️ <span>' + (treehole.likeCount || 0) + '</span></button>' +
                    '<button onclick="collectCollectTreehole(' + holeId + ')" style="flex:1;padding:5px;border:1px solid var(--border-color);border-radius:5px;background:var(--card-bg);color:var(--text-color);cursor:pointer;font-size:13px;font-weight:500;">⭐ <span>' + (treehole.collectCount || 0) + '</span></button>';
            }
            var commentHtml = '';
            if (comments && comments.length > 0) {
                comments.forEach(function(c) {
                    commentHtml += '<div class="comment-item" style="padding:6px 0;border-bottom:1px solid var(--border-color);font-size:13px;">' +
                        '<strong style="font-size:13px;">' + (c.userName || '用户') + '</strong> ' +
                        '<span style="color:#999;font-size:12px;">' + formatCollectFullDate(c.createTime) + '</span>' +
                        '<p style="margin-top:3px;font-size:13px;line-height:1.9;">' + c.content + '</p></div>';
                });
            } else {
                commentHtml = '<div style="text-align:center;padding:15px 5px;"><p style="font-size:12px;color:#999;">💬 暂无评论</p><p style="font-size:10px;color:#bbb;">快来发表第一条评论吧</p></div>';
            }
            if (commentListEl) commentListEl.innerHTML = commentHtml;
            var commentInput = document.getElementById('collectCommentInput');
            if (commentInput) commentInput.value = '';
        }
    });
}

function closeCollectTreeholeDetail() {
    var modal = document.getElementById('collectTreeholeDetailModal');
    if (modal) modal.style.display = 'none';
    currentCollectHoleId = null;
}

function closeCollectPlaylistDetail() {
    var modal = document.getElementById('collectPlaylistDetailModal');
    if (modal) modal.style.display = 'none';
    currentCollectPlaylistId = null;
}

function submitCollectComment() {
    if (!getToken()) { showLoginModal(); return; }
    if (!currentCollectHoleId) return;
    var input = document.getElementById('collectCommentInput');
    if (!input) return;
    var content = input.value.trim();
    if (!content) { alert('请输入评论内容'); return; }
    if (content.length > 300) { alert('评论最多300字'); return; }
    request('/api/treehole/comment', 'POST', {holeId: currentCollectHoleId, content: content}, function(res) {
        if (res.code === 200) {
            alert('评论成功');
            loadTreeholeDetailInModal(currentCollectHoleId);
        } else { alert(res.msg); }
    });
}

function collectLikeTreehole(holeId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/treehole/like', 'POST', {holeId: holeId}, function(res) {
        alert(res.data);
        loadTreeholeDetailInModal(holeId);
        if (typeof loadTreeholes === 'function') loadTreeholes();
    });
}

function collectCollectTreehole(holeId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/treehole/collect', 'POST', {holeId: holeId}, function(res) {
        alert(res.data);
        loadTreeholeDetailInModal(holeId);
    });
}

function collectLikePlaylist(playlistId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/playlist/like', 'POST', {playlistId: playlistId}, function(res) {
        alert(res.data);
        loadPlaylistDetailInModal(playlistId);
    });
}

function collectCollectPlaylist(playlistId) {
    if (!getToken()) { showLoginModal(); return; }
    request('/api/playlist/collect', 'POST', {playlistId: playlistId}, function(res) {
        alert(res.data);
        loadPlaylistDetailInModal(playlistId);
    });
}

// ==================== 工具函数 ====================

function formatCollectDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return (d.getMonth() + 1) + '-' + d.getDate();
}

function formatCollectFullDate(dateStr) {
    if (!dateStr) return '';
    var date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    var hours = String(date.getHours()).padStart(2, '0');
    var minutes = String(date.getMinutes()).padStart(2, '0');
    return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
}

function goToProfileCollects(type) {
    var dropdown = document.getElementById('collectDropdown');
    if (dropdown) dropdown.style.display = 'none';
    if (!getToken()) { showLoginModal(); return; }
    sessionStorage.setItem('gotoCollects', type);
    window.location.href = '/profile';
}

function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function initCommon() {
    setTheme(getTheme());
    checkLoginStatus();
    startOnlineHeartbeat();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { initCommon(); });
} else {
    initCommon();
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-collect')) {
        var cd = document.getElementById('collectDropdown');
        if (cd) cd.style.display = 'none';
    }
    if (!e.target.closest('.nav-user')) {
        var ud = document.getElementById('userDropdown');
        if (ud) ud.style.display = 'none';
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeCollectTreeholeDetail();
        closeCollectPlaylistDetail();
    }
});

function syncNavAvatar(avatarUrl) {
    var navAvatar = document.getElementById('userAvatar');
    if (navAvatar) { navAvatar.src = avatarUrl; }
}
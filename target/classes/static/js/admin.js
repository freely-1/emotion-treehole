// B任务：管理后台交互逻辑

/**
 * 管理后台公共函数
 */

// 检查管理员登录状态
function checkAdminAuth() {
    var adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
        window.location.href = '/admin';
        return false;
    }
    return true;
}

// 管理员退出
function adminLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin';
}

// 管理后台专用请求函数
function adminRequest(url, method, data, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    var adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
        xhr.setRequestHeader('Authorization', 'Bearer ' + adminToken);
    }

    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                var res = JSON.parse(xhr.responseText);
                if (callback) callback(res);
            } else if (xhr.status === 401 || xhr.status === 403) {
                alert('登录已过期，请重新登录');
                localStorage.removeItem('adminToken');
                window.location.href = '/admin';
            } else {
                alert('请求失败');
            }
        }
    };

    xhr.send(data ? JSON.stringify(data) : null);
}

// 格式化日期
function formatAdminDate(dateStr) {
    if (!dateStr) return '-';
    var date = new Date(dateStr);
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    var hours = String(date.getHours()).padStart(2, '0');
    var minutes = String(date.getMinutes()).padStart(2, '0');
    return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes;
}

// 确认删除弹窗
function confirmDelete(message, callback) {
    if (confirm(message || '确定要删除吗？')) {
        if (callback) callback();
    }
}

// 显示提示消息
function showAdminToast(message, type) {
    var toast = document.createElement('div');
    toast.style.cssText =
        'position:fixed;top:20px;right:20px;padding:12px 24px;border-radius:8px;color:white;z-index:9999;' +
        'animation: slideIn 0.3s ease;' +
        'background:' + (type === 'success' ? '#52C41A' : type === 'error' ? '#e74c3c' : '#3498db');
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function() {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(function() {
            document.body.removeChild(toast);
        }, 300);
    }, 2000);
}

// 页面加载时检查权限
document.addEventListener('DOMContentLoaded', function() {
    // 如果在管理页面，检查权限
    if (window.location.pathname.startsWith('/admin/') &&
        window.location.pathname !== '/admin' &&
        !window.location.pathname.includes('login')) {
        checkAdminAuth();
    }
});
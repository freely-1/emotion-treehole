// A任务：登录逻辑
var loginMode = 'password';

// ===== 新增：打开登录弹窗时清空输入框 =====
var origShowLoginModal = showLoginModal;
showLoginModal = function() {
    origShowLoginModal();
    setTimeout(function() {
        var phoneEl = document.getElementById('loginPhone');
        var passwordEl = document.getElementById('loginPassword');
        if (phoneEl) phoneEl.value = '';
        if (passwordEl) passwordEl.value = '';
    }, 100);
};

function toggleLoginMode() {
    if (loginMode === 'password') {
        loginMode = 'code';
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('codeForm').style.display = 'block';
    } else {
        loginMode = 'password';
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('codeForm').style.display = 'none';
    }
}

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
    var phone = document.getElementById('codePhone').value;
    var code = document.getElementById('codeInput').value;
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
            }
        });
}

function sendCode() {
    var btn = document.getElementById('sendCodeBtn');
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
// 前后端分离模式 - API 客户端
// 所有请求通过 API_BASE_URL 访问后端，使用 Bearer Token 认证

// API_BASE_URL 从 config.js 加载
if (typeof API_BASE_URL === 'undefined') {
    var API_BASE_URL = 'http://localhost:8000';
}

// 全局变量
let currentUser = null;
let appConfig = null;
let PAYMENT_ENABLED = false;

// 获取存储的 token
function getToken() {
    return localStorage.getItem('session_token');
}

// 保存 token
function saveToken(token) {
    localStorage.setItem('session_token', token);
}

// 清除 token
function clearToken() {
    localStorage.removeItem('session_token');
}

// 带认证的 fetch 封装
function apiFetch(path, options = {}) {
    const url = `${API_BASE_URL}${path}`;
    const token = getToken();
    if (!options.headers) {
        options.headers = {};
    }
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }
    console.log(`[API] ${options.method || 'GET'} ${path}`);
    return fetch(url, options);
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', async () => {
    console.log('[Init] API_BASE_URL:', API_BASE_URL);
    await loadConfig();
    if (PAYMENT_ENABLED) {
        await checkLoginStatus();
    }
});

// 加载配置
async function loadConfig() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/config`);
        appConfig = await response.json();
        PAYMENT_ENABLED = appConfig.payment_enabled;
        console.log('[Config] payment_enabled:', PAYMENT_ENABLED);
        if (PAYMENT_ENABLED) {
            // 显示登录提示（默认未登录状态）
            showLoginPrompt();
        }
    } catch (error) {
        console.error('[Config] 加载配置失败:', error);
    }
}

// 检查登录状态
async function checkLoginStatus() {
    const token = getToken();
    if (!token) {
        showLoginPrompt();
        return;
    }
    try {
        const response = await apiFetch('/api/user/info');
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            updateUserDisplay();
            console.log('[Auth] 已登录:', currentUser.phone);
        } else {
            clearToken();
            showLoginPrompt();
        }
    } catch (error) {
        console.error('[Auth] 检查登录状态失败:', error);
        showLoginPrompt();
    }
}

// 更新用户显示
function updateUserDisplay() {
    document.getElementById('user-info').style.display = 'flex';
    document.getElementById('login-prompt').style.display = 'none';
    let totalCredits = currentUser.credits;
    if (currentUser.monthly_subscription) {
        const sub = currentUser.monthly_subscription;
        totalCredits += (sub.credits_total - sub.credits_used);
    }
    document.getElementById('credits-value').textContent = totalCredits;
}

// 显示登录提示
function showLoginPrompt() {
    document.getElementById('user-info').style.display = 'none';
    document.getElementById('login-prompt').style.display = 'flex';
}

// 切换标签页
function switchTab(tabName) {
    document.querySelectorAll('.panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    document.getElementById(`${tabName}-panel`).classList.add('active');
    event.target.classList.add('active');
    hideError();
}

// 显示/隐藏模态框
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    const msg = document.getElementById(modalId + '-message');
    if (msg) { msg.style.display = 'none'; msg.textContent = ''; }
}

function showLoginModal() { showModal('login-modal'); }
function showRegisterModal() { showModal('register-modal'); }

function showRechargeModal() {
    showModal('recharge-modal');
    loadPackages();
}

function showUserModal() {
    showModal('user-modal');
    updateUserModalInfo();
}

// 加载套餐信息
function loadPackages() {
    if (!appConfig) return;

    const creditPackagesDiv = document.getElementById('credit-packages');
    creditPackagesDiv.innerHTML = '';
    Object.entries(appConfig.credit_packages).forEach(([id, pkg]) => {
        const card = document.createElement('div');
        card.className = 'package-card';
        card.innerHTML = `
            <div class="package-credits">${pkg.credits}张</div>
            <div class="package-price">¥${pkg.price}</div>
        `;
        card.onclick = () => purchaseCredits(id);
        creditPackagesDiv.appendChild(card);
    });

    const monthlyPackagesDiv = document.getElementById('monthly-packages');
    monthlyPackagesDiv.innerHTML = '';
    Object.entries(appConfig.monthly_packages).forEach(([id, pkg]) => {
        const card = document.createElement('div');
        card.className = 'package-card';
        if (id === 'standard') card.classList.add('recommended');
        card.innerHTML = `
            <div class="package-name">${pkg.name}</div>
            <div class="package-credits">${pkg.credits}张/月</div>
            <div class="package-price">¥${pkg.price}</div>
            ${id === 'standard' ? '<div class="package-badge">推荐</div>' : ''}
        `;
        card.onclick = () => purchaseMonthly(id);
        monthlyPackagesDiv.appendChild(card);
    });
}

// 更新用户模态框信息
function updateUserModalInfo() {
    if (!currentUser) return;
    document.getElementById('user-phone').textContent = currentUser.phone;
    document.getElementById('user-credits').textContent = currentUser.credits;
    document.getElementById('user-referral-code').textContent = currentUser.referral_code;
    if (currentUser.monthly_subscription) {
        const sub = currentUser.monthly_subscription;
        const remaining = sub.credits_total - sub.credits_used;
        document.getElementById('user-monthly-status').textContent =
            `已开通 (剩余 ${remaining}/${sub.credits_total} 张)`;
    } else {
        document.getElementById('user-monthly-status').textContent = '未开通';
    }
}

// 复制推荐码
function copyReferralCode() {
    const code = document.getElementById('user-referral-code').textContent;
    navigator.clipboard.writeText(code).then(() => {
        showSuccess('推荐码已复制到剪贴板');
    });
}

// 在 modal 内显示消息
function showModalMessage(modalId, message, isSuccess = true) {
    const msgDiv = document.getElementById(modalId + '-message');
    if (!msgDiv) return;
    msgDiv.textContent = message;
    msgDiv.style.display = 'block';
    msgDiv.style.color = isSuccess ? '#28a745' : '#dc3545';
    msgDiv.style.background = isSuccess ? '#d4edda' : '#f8d7da';
    msgDiv.style.padding = '10px 15px';
    msgDiv.style.borderRadius = '8px';
    msgDiv.style.marginBottom = '10px';
    msgDiv.style.textAlign = 'center';
    msgDiv.style.fontWeight = '500';
}

// 用户注册
async function register() {
    const phone = document.getElementById('register-phone').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const referralCode = document.getElementById('register-referral').value.trim();

    if (!phone || !password) {
        showError('请填写完整信息');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone,
                password,
                referral_code: referralCode || null
            })
        });

        const data = await response.json();

        if (response.ok) {
            saveToken(data.session_id);
            currentUser = data.user;
            showModalMessage('register-modal', '注册成功！已赠送每日免费额度');
            setTimeout(() => {
                closeModal('register-modal');
                updateUserDisplay();
            }, 1000);
            console.log('[Auth] 注册成功:', phone);
        } else {
            showModalMessage('register-modal', data.detail || data.error || '注册失败', false);
        }
    } catch (error) {
        console.error('[Auth] 注册失败:', error);
        showModalMessage('register-modal', '网络错误，请重试', false);
    }
}

// 用户登录
async function login() {
    const phone = document.getElementById('login-phone').value.trim();
    const password = document.getElementById('login-password').value.trim();

    if (!phone || !password) {
        showError('请填写完整信息');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password })
        });

        const data = await response.json();

        if (response.ok) {
            saveToken(data.session_id);
            currentUser = data.user;
            showModalMessage('login-modal', '登录成功');
            setTimeout(() => {
                closeModal('login-modal');
                updateUserDisplay();
            }, 1000);
            console.log('[Auth] 登录成功:', phone);
        } else {
            showModalMessage('login-modal', data.detail || data.error || '登录失败', false);
        }
    } catch (error) {
        console.error('[Auth] 登录失败:', error);
        showModalMessage('login-modal', '网络错误，请重试', false);
    }
}

// 用户登出
async function logout() {
    try {
        await apiFetch('/api/logout', { method: 'POST' });
        currentUser = null;
        clearToken();
        showLoginPrompt();
        showSuccess('已退出登录');
        console.log('[Auth] 已登出');
    } catch (error) {
        showError('退出失败');
    }
}

// 购买张数套餐
async function purchaseCredits(packageId) {
    if (!confirm('确认购买此套餐？')) return;
    try {
        const response = await apiFetch('/api/purchase/credits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ package_id: packageId })
        });
        const data = await response.json();
        if (response.ok) {
            currentUser = data.user;
            updateUserDisplay();
            closeModal('recharge-modal');
            showSuccess('购买成功！');
        } else {
            showError(data.detail || data.error || '购买失败');
        }
    } catch (error) {
        showError('网络错误，请重试');
    }
}

// 购买月度套餐
async function purchaseMonthly(packageType) {
    if (!confirm('确认购买此月卡套餐？')) return;
    try {
        const response = await apiFetch('/api/purchase/monthly', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ package_type: packageType })
        });
        const data = await response.json();
        if (response.ok) {
            currentUser = data.user;
            updateUserDisplay();
            closeModal('recharge-modal');
            showSuccess('购买成功！');
        } else {
            showError(data.detail || data.error || '购买失败');
        }
    } catch (error) {
        showError('网络错误，请重试');
    }
}

// 显示错误消息
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => { errorDiv.style.display = 'none'; }, 5000);
}

// 显示成功消息
function showSuccess(message) {
    const successDiv = document.getElementById('success-message');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    setTimeout(() => { successDiv.style.display = 'none'; }, 3000);
}

// 隐藏错误消息
function hideError() {
    document.getElementById('error-message').style.display = 'none';
    document.getElementById('success-message').style.display = 'none';
}

// 设置按钮加载状态
function setButtonLoading(button, loading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoading = button.querySelector('.btn-loading');
    if (loading) {
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        btnLoading.innerHTML = '<span class="loading"></span>生成中...';
        button.disabled = true;
    } else {
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        button.disabled = false;
    }
}

// 文生图
async function generateTextToImage() {
    const prompt = document.getElementById('text-prompt').value.trim();
    const button = event.target;

    if (!prompt) {
        showError('请输入提示词');
        return;
    }

    document.getElementById('text-result').style.display = 'none';
    hideError();
    setButtonLoading(button, true);

    try {
        const response = await apiFetch('/api/text-to-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                showLoginModal();
            } else if (response.status === 402) {
                showRechargeModal();
            }
            throw new Error(data.detail || data.error || '生成失败');
        }

        if (data.user) {
            currentUser = data.user;
            updateUserDisplay();
        } else if (PAYMENT_ENABLED) {
            refreshUserInfo();
        }

        const resultDiv = document.getElementById('text-result');
        const outputImage = document.getElementById('text-output-image');
        const tokensSpan = document.getElementById('text-tokens');
        const downloadLink = document.getElementById('text-download');

        const imageUrl = `${API_BASE_URL}${data.url}`;
        outputImage.src = imageUrl;
        tokensSpan.textContent = `提示词: ${data.usage.prompt_tokens}, 生成: ${data.usage.generated_tokens}, 总计: ${data.usage.total_tokens}`;
        downloadLink.href = imageUrl;
        downloadLink.download = data.filename;

        resultDiv.style.display = 'block';
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        console.log('[Generate] 文生图成功:', data.filename);

    } catch (error) {
        showError(error.message);
        console.error('[Generate] 文生图失败:', error);
    } finally {
        setButtonLoading(button, false);
    }
}

// 兜底刷新用户信息
async function refreshUserInfo() {
    try {
        const response = await apiFetch('/api/user/info');
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            updateUserDisplay();
        }
    } catch (e) {
        console.error('[Auth] 刷新用户信息失败:', e);
    }
}

// 处理图片上传（支持多文件）
function handleImageUpload(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (const file of files) {
        if (file.size > 16 * 1024 * 1024) {
            showError('文件大小不能超过 16MB: ' + file.name);
            event.target.value = '';
            return;
        }
    }

    if (files.length === 1) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewImage = document.getElementById('preview-image');
            const placeholder = document.querySelector('#upload-area .upload-placeholder');
            previewImage.src = e.target.result;
            previewImage.style.display = 'block';
            placeholder.style.display = 'none';
        };
        reader.readAsDataURL(files[0]);
    } else {
        const placeholder = document.querySelector('#upload-area .upload-placeholder');
        const previewImage = document.getElementById('preview-image');
        previewImage.style.display = 'none';
        placeholder.style.display = 'block';
        placeholder.innerHTML = `<span class="upload-icon">📁</span><p>已选择 ${files.length} 张图片</p><p class="upload-hint">点击"生成图像"开始批量处理</p>`;
    }
}

// 图生图
async function generateImageToImage() {
    const fileInput = document.getElementById('image-upload');
    const prompt = document.getElementById('image-prompt').value.trim();
    const button = event.target;

    if (!fileInput.files || fileInput.files.length === 0) {
        showError('请上传图片');
        return;
    }

    if (!prompt) {
        showError('请输入提示词');
        return;
    }

    // 多文件走批量处理
    if (fileInput.files.length > 1) {
        return generateBatchImageToImage(fileInput.files, prompt, button);
    }

    document.getElementById('image-result').style.display = 'none';
    document.getElementById('batch-result').style.display = 'none';
    hideError();
    setButtonLoading(button, true);

    try {
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);
        formData.append('prompt', prompt);

        const token = getToken();
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/api/image-to-image`, {
            method: 'POST',
            headers: headers,
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                showLoginModal();
            } else if (response.status === 402) {
                showRechargeModal();
            }
            throw new Error(data.detail || data.error || '生成失败');
        }

        if (data.user) {
            currentUser = data.user;
            updateUserDisplay();
        } else if (PAYMENT_ENABLED) {
            refreshUserInfo();
        }

        const resultDiv = document.getElementById('image-result');
        const outputImage = document.getElementById('image-output-image');
        const tokensSpan = document.getElementById('image-tokens');
        const downloadLink = document.getElementById('image-download');

        const imageUrl = `${API_BASE_URL}${data.url}`;
        outputImage.src = imageUrl;
        tokensSpan.textContent = `提示词: ${data.usage.prompt_tokens}, 生成: ${data.usage.generated_tokens}, 总计: ${data.usage.total_tokens}`;
        downloadLink.href = imageUrl;
        downloadLink.download = data.filename;

        resultDiv.style.display = 'block';
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        console.log('[Generate] 图生图成功:', data.filename);

    } catch (error) {
        showError(error.message);
        console.error('[Generate] 图生图失败:', error);
    } finally {
        setButtonLoading(button, false);
    }
}

// 批量生成结果 URL 列表（用于一键下载）
let batchDownloadUrls = [];

// 批量图生图（异步执行，不阻塞 UI）
function generateBatchImageToImage(files, prompt, button) {
    document.getElementById('image-result').style.display = 'none';
    document.getElementById('batch-result').style.display = 'block';
    document.getElementById('batch-download-all').style.display = 'none';
    const progressSpan = document.getElementById('batch-progress');
    const resultList = document.getElementById('batch-result-list');
    resultList.innerHTML = '';
    batchDownloadUrls = [];
    hideError();

    const total = files.length;
    let completed = 0;
    progressSpan.textContent = `0/${total}`;

    // 复制文件列表（避免引用丢失）
    const fileArray = Array.from(files);

    // 异步逐张处理
    async function processBatch() {
        for (let i = 0; i < fileArray.length; i++) {
            const file = fileArray[i];
            const itemDiv = document.createElement('div');
            itemDiv.className = 'batch-result-item';
            itemDiv.innerHTML = `<div class="batch-item-name">${file.name}</div><div class="batch-item-status">生成中...</div>`;
            resultList.appendChild(itemDiv);

            try {
                const formData = new FormData();
                formData.append('image', file);
                formData.append('prompt', prompt);

                const token = getToken();
                const headers = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const response = await fetch(`${API_BASE_URL}/api/image-to-image`, {
                    method: 'POST',
                    headers: headers,
                    body: formData
                });
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.detail || data.error || '生成失败');
                }

                const imageUrl = `${API_BASE_URL}${data.url}`;
                batchDownloadUrls.push({ url: imageUrl, filename: data.filename });
                itemDiv.innerHTML = `
                    <div class="batch-item-preview"><img src="${imageUrl}" alt="${file.name}"></div>
                    <div class="batch-item-info">
                        <div class="batch-item-name">${file.name}</div>
                        <a href="${imageUrl}" download="${data.filename}" class="btn-small">下载</a>
                    </div>
                `;
                itemDiv.classList.add('success');

                if (data.user) {
                    currentUser = data.user;
                    updateUserDisplay();
                }
            } catch (e) {
                itemDiv.innerHTML = `<div class="batch-item-name">${file.name}</div><div class="batch-item-status error">失败: ${e.message}</div>`;
                itemDiv.classList.add('failed');
            }

            completed++;
            progressSpan.textContent = `${completed}/${total}`;
        }

        // 全部完成
        if (PAYMENT_ENABLED) refreshUserInfo();
        if (batchDownloadUrls.length > 0) {
            document.getElementById('batch-download-all').style.display = 'inline-block';
        }
        showBatchDoneModal(batchDownloadUrls.length, total);
    }

    // 异步启动，不阻塞
    processBatch();
}

// 显示批量完成弹窗（页面正中心）
function showBatchDoneModal(success, total) {
    document.getElementById('batch-done-message').textContent =
        `图片生成已完成！成功 ${success}/${total} 张`;
    showModal('batch-done-modal');
}

// 一键下载全部批量生成的图片（打包为 zip）
async function batchDownloadAll() {
    const btn = document.getElementById('batch-download-all');
    btn.disabled = true;
    btn.textContent = '打包中...';

    try {
        const zip = new JSZip();
        for (const item of batchDownloadUrls) {
            const resp = await fetch(item.url);
            const blob = await resp.blob();
            zip.file(item.filename, blob);
        }
        const content = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(content);
        a.download = '批量生成图片.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
    } catch (e) {
        showError('打包下载失败: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.textContent = '一键下载全部';
    }
}

// 拖拽上传支持
const uploadArea = document.getElementById('upload-area');

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#667eea';
    uploadArea.style.background = '#f0f0ff';
});

uploadArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#e0e0e0';
    uploadArea.style.background = '#fafafa';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#e0e0e0';
    uploadArea.style.background = '#fafafa';

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const fileInput = document.getElementById('image-upload');
        fileInput.files = files;
        handleImageUpload({ target: fileInput });
    }
});

// 点击模态框外部关闭
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

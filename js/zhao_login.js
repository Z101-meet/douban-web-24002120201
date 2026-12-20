/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_login.js（登录页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页逻辑。职责：
 *       1. 加载并刷新服务端生成的图形验证码 SVG
 *       2. 校验表单后调用登录接口，成功后保存 token 与用户信息并跳转
 *       3. 支持登录后回跳（URL 的 redirect 参数，仅允许站内地址）
 */

const zhaoLoginState = { captchaId: '' };

/** 加载图形验证码 */
async function zhaoLoadLoginCaptcha() {
  const zhaoBox = document.getElementById('zhao_captcha_box');
  zhaoBox.innerHTML = '<span>加载中…</span>';
  try {
    const zhaoData = await zhaoApi.user.captcha();
    zhaoLoginState.captchaId = zhaoData.captcha_id;
    zhaoBox.innerHTML = zhaoData.svg;
  } catch (zhaoError) {
    zhaoBox.innerHTML = '<span>点击重试</span>';
    console.error('[zhao_login] 验证码加载失败：', zhaoError);
  }
}

/** 获取安全的回跳地址，阻止跳转到站外 */
function zhaoGetSafeRedirect() {
  const zhaoRedirect = zhaoQuery('redirect');
  if (!zhaoRedirect || /^https?:|^\/\//i.test(zhaoRedirect)) {
    return 'index.html';
  }
  return zhaoRedirect;
}

document.addEventListener('DOMContentLoaded', () => {
  const zhaoUsernameInput = document.getElementById('zhao_username');
  const zhaoCachedUser = zhaoGetUser();
  if (zhaoCachedUser && zhaoCachedUser.username) {
    zhaoUsernameInput.value = zhaoCachedUser.username;
  }
  if (zhaoQuery('username')) {
    zhaoUsernameInput.value = zhaoQuery('username');
  }
  // 从后台页面跳转过来时，提示需要管理员账号登录
  const zhaoRedirectTarget = zhaoQuery('redirect') || '';
  const zhaoAuthSub = document.querySelector('.zhao_auth_sub');
  if (zhaoAuthSub && zhaoRedirectTarget.indexOf('admin/') === 0) {
    zhaoAuthSub.textContent = '数据仪表盘与后台管理需要管理员登录，演示管理员账号：admin / 123456，登录后将自动返回后台页面。';
    zhaoUsernameInput.value = zhaoUsernameInput.value || 'admin';
  }

  zhaoLoadLoginCaptcha();
  document.getElementById('zhao_captcha_box').addEventListener('click', zhaoLoadLoginCaptcha);

  document.getElementById('zhao_login_form').addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault();
    const zhaoUsername = zhaoUsernameInput.value.trim();
    const zhaoPassword = document.getElementById('zhao_password').value;
    const zhaoCaptcha = document.getElementById('zhao_captcha').value.trim();

    if (!zhaoUsername || !zhaoPassword) {
      zhaoToast('请输入用户名和密码', 'error');
      return;
    }
    if (!zhaoLoginState.captchaId) {
      zhaoToast('验证码未加载，请点击验证码图片刷新', 'error');
      return;
    }
    if (zhaoCaptcha.length !== 4) {
      zhaoToast('请输入 4 位图形验证码', 'error');
      return;
    }

    const zhaoSubmit = document.getElementById('zhao_login_submit');
    zhaoSubmit.disabled = true;
    zhaoSubmit.textContent = '登录中…';
    try {
      const zhaoData = await zhaoApi.user.login({
        username: zhaoUsername,
        password: zhaoPassword,
        captcha_id: zhaoLoginState.captchaId,
        captcha_code: zhaoCaptcha
      });
      zhaoSaveAuth(zhaoData.token, zhaoData.user);
      zhaoToast('登录成功，正在跳转…');
      setTimeout(() => {
        window.location.href = zhaoGetSafeRedirect();
      }, 500);
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '登录失败，请稍后重试', 'error');
      document.getElementById('zhao_captcha').value = '';
      zhaoLoadLoginCaptcha();
    } finally {
      zhaoSubmit.disabled = false;
      zhaoSubmit.textContent = '登 录';
    }
  });
});

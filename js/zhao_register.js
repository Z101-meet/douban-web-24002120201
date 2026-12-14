/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_register.js（注册页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页逻辑。前端先按与后端一致的规则做格式校验，提交成功后跳转登录页。
 */

const ZHAO_USERNAME_REG = /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/;
const ZHAO_PASSWORD_REG = /^(?=.*[a-zA-Z])(?=.*\d)[^\s]{6,20}$/;
const ZHAO_EMAIL_REG = /^[\w.-]+@[\w-]+\.[\w.]+$/;
const ZHAO_PHONE_REG = /^1[3-9]\d{9}$/;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zhao_register_form').addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault();

    const zhaoUsername = document.getElementById('zhao_reg_username').value.trim();
    const zhaoNickname = document.getElementById('zhao_reg_nickname').value.trim();
    const zhaoPassword = document.getElementById('zhao_reg_password').value;
    const zhaoConfirm = document.getElementById('zhao_reg_confirm').value;
    const zhaoEmail = document.getElementById('zhao_reg_email').value.trim();
    const zhaoPhone = document.getElementById('zhao_reg_phone').value.trim();

    if (!ZHAO_USERNAME_REG.test(zhaoUsername)) {
      zhaoToast('用户名需以字母开头，4-16 位字母、数字或下划线', 'error');
      return;
    }
    if (!ZHAO_PASSWORD_REG.test(zhaoPassword)) {
      zhaoToast('密码需 6-20 位，且同时包含字母与数字', 'error');
      return;
    }
    if (zhaoPassword !== zhaoConfirm) {
      zhaoToast('两次输入的密码不一致', 'error');
      return;
    }
    if (zhaoEmail && !ZHAO_EMAIL_REG.test(zhaoEmail)) {
      zhaoToast('邮箱格式不正确', 'error');
      return;
    }
    if (zhaoPhone && !ZHAO_PHONE_REG.test(zhaoPhone)) {
      zhaoToast('手机号格式不正确', 'error');
      return;
    }

    const zhaoSubmit = document.getElementById('zhao_register_submit');
    zhaoSubmit.disabled = true;
    zhaoSubmit.textContent = '注册中…';
    try {
      await zhaoApi.user.register({
        username: zhaoUsername,
        password: zhaoPassword,
        nickname: zhaoNickname,
        email: zhaoEmail,
        phone: zhaoPhone
      });
      zhaoToast('注册成功，正在前往登录…');
      setTimeout(() => {
        window.location.href = `login.html?username=${encodeURIComponent(zhaoUsername)}`;
      }, 900);
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '注册失败，请稍后重试', 'error');
    } finally {
      zhaoSubmit.disabled = false;
      zhaoSubmit.textContent = '注 册';
    }
  });
});

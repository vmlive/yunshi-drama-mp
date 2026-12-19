/**
 * 云函数 login
 * 小程序天然免登录：openid 由微信注入，客户端无需登录流程。
 * 本函数只返回可信 openid，并在 users 集合建立/更新用户档案（不手写 _openid）。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) {
    return { ok: false, message: '无法获取用户身份' };
  }

  try {
    const now = Date.now();
    const users = db.collection('users');
    const found = await users.where({ _openid: openid }).limit(1).get();

    if (!found.data || found.data.length === 0) {
      await users.add({
        data: {
          nickName: '',
          avatarUrl: '',
          createdAt: now,
          updatedAt: now
        }
      });
    } else {
      await users.doc(found.data[0]._id).update({ data: { updatedAt: now } });
    }

    return { ok: true, data: { openid } };
  } catch (err) {
    console.error('[login] 失败', err);
    return { ok: false, message: '登录失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

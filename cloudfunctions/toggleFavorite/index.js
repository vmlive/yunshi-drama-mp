/**
 * 云函数 toggleFavorite
 * 收藏/取消收藏。服务端按 openid + dramaId 定位记录，前端只传目标状态。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const dramaId = (event.dramaId || '').trim();
  const favorited = !!event.favorited;

  if (!openid) return { ok: false, message: '无法获取用户身份' };
  if (!dramaId) return { ok: false, message: '缺少剧集 ID' };

  try {
    const records = db.collection('records');
    const found = await records.where({ _openid: openid, dramaId }).limit(1).get();
    const now = Date.now();

    if (found.data && found.data.length) {
      await records.doc(found.data[0]._id).update({ data: { favorited, updatedAt: now } });
    } else {
      await records.add({
        data: {
          dramaId, episodeId: '', progressSec: 0, liked: false, favorited,
          createdAt: now, updatedAt: now
        }
      });
    }
    return { ok: true, data: { favorited } };
  } catch (err) {
    console.error('[toggleFavorite] 失败', err);
    return { ok: false, message: '收藏操作失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

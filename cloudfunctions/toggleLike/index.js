/**
 * 云函数 toggleLike
 * 点赞/取消点赞。服务端按 openid + dramaId 定位记录。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const dramaId = (event.dramaId || '').trim();
  const liked = !!event.liked;

  if (!openid) return { ok: false, message: '无法获取用户身份' };
  if (!dramaId) return { ok: false, message: '缺少剧集 ID' };

  try {
    const records = db.collection('records');
    const found = await records.where({ _openid: openid, dramaId }).limit(1).get();
    const now = Date.now();

    if (found.data && found.data.length) {
      await records.doc(found.data[0]._id).update({ data: { liked, updatedAt: now } });
    } else {
      await records.add({
        data: {
          dramaId, episodeId: '', progressSec: 0, liked, favorited: false,
          createdAt: now, updatedAt: now
        }
      });
    }
    return { ok: true, data: { liked } };
  } catch (err) {
    console.error('[toggleLike] 失败', err);
    return { ok: false, message: '点赞操作失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

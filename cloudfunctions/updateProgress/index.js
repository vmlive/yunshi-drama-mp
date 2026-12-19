/**
 * 云函数 updateProgress
 * 写入观看进度。身份来自 getWXContext().OPENID，忽略前端传入的 openid。
 * 校验 dramaId / episodeId 归属一致性，进度为非负整数。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const dramaId = (event.dramaId || '').trim();
  const episodeId = (event.episodeId || '').trim();
  const progressSec = Math.max(0, Math.floor(Number(event.progressSec) || 0));

  if (!openid) return { ok: false, message: '无法获取用户身份' };
  if (!dramaId || !episodeId) return { ok: false, message: '参数不完整' };

  try {
    // 校验分集确实属于该剧本，防止伪造关联
    const epRes = await db.collection('episodes')
      .where({ _id: episodeId, dramaId })
      .limit(1)
      .get();
    if (!epRes.data || !epRes.data.length) {
      return { ok: false, message: '分集归属校验失败' };
    }

    const records = db.collection('records');
    const found = await records.where({ _openid: openid, dramaId }).limit(1).get();
    const now = Date.now();

    if (found.data && found.data.length) {
      await records.doc(found.data[0]._id).update({
        data: { episodeId, progressSec, updatedAt: now }
      });
    } else {
      // 不手写 _openid：云函数内 add 会自动写入调用者 openid
      await records.add({
        data: { dramaId, episodeId, progressSec, liked: false, favorited: false, createdAt: now, updatedAt: now }
      });
    }

    return { ok: true, data: { progressSec } };
  } catch (err) {
    console.error('[updateProgress] 失败', err);
    return { ok: false, message: '进度写入失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

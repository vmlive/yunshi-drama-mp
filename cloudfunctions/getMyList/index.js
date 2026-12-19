/**
 * 云函数 getMyList
 * 当前用户的观看/收藏/点赞列表。先取该 openid 的 records，再批量关联剧集元数据。
 * 只查当前 openid 的记录，不做跨用户读取。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async () => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, message: '无法获取用户身份' };

  try {
    const recRes = await db.collection('records')
      .where({ _openid: openid })
      .orderBy('updatedAt', 'desc')
      .limit(100)
      .get();

    const recs = recRes.data || [];
    if (!recs.length) return { ok: true, data: { list: [] } };

    const ids = recs.map(r => r.dramaId).filter(Boolean);
    const dramaRes = await db.collection('dramas')
      .where({ _id: _.in(ids) })
      .limit(100)
      .get();
    const dramaMap = {};
    (dramaRes.data || []).forEach(d => { dramaMap[d._id] = d; });

    const list = recs.map(r => {
      const d = dramaMap[r.dramaId];
      if (!d) return null;
      return {
        dramaId: r.dramaId,
        title: d.title,
        cover: d.cover,
        progressSec: r.progressSec || 0,
        episodeId: r.episodeId || '',
        favorited: !!r.favorited,
        liked: !!r.liked
      };
    }).filter(Boolean);

    return { ok: true, data: { list } };
  } catch (err) {
    console.error('[getMyList] 失败', err);
    return { ok: false, message: '我的列表查询失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

/**
 * 云函数 getDramaDetail
 * 剧集详情 + 分集列表 + 当前用户的观看记录。
 * 观看记录按服务端 openid 查询，不信任前端传入的 openid。
 * 注意：正式环境视频地址须使用微信官方短剧播放器插件的过审链接，
 *       本函数返回的 videoUrl 字段由运营数据导入时填入（云存储 fileID 或过审链接）。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const dramaId = (event.dramaId || '').trim();

  if (!dramaId) {
    return { ok: false, message: '缺少剧集 ID' };
  }

  try {
    const dramaRes = await db.collection('dramas').doc(dramaId).get().catch(() => null);
    if (!dramaRes || !dramaRes.data) {
      return { ok: true, data: null };
    }

    const epRes = await db.collection('episodes')
      .where({ dramaId })
      .orderBy('index', 'asc')
      .limit(100)
      .get();

    const episodes = epRes.data || [];

    // 观看记录：仅查当前 openid 的
    let record = { episodeId: '', progressSec: 0, liked: false, favorited: false };
    if (openid) {
      const recRes = await db.collection('records')
        .where({ _openid: openid, dramaId })
        .limit(1)
        .get();
      if (recRes.data && recRes.data.length) {
        const r = recRes.data[0];
        record = {
          episodeId: r.episodeId || '',
          progressSec: r.progressSec || 0,
          liked: !!r.liked,
          favorited: !!r.favorited
        };
      }
    }

    // 续播剧集兜底
    if (!episodes.some(e => e._id === record.episodeId)) {
      record.episodeId = episodes.length ? episodes[0]._id : '';
    }

    return { ok: true, data: { drama: dramaRes.data, episodes, record } };
  } catch (err) {
    console.error('[getDramaDetail] 失败', err);
    return { ok: false, message: '详情查询失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

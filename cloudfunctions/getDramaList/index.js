/**
 * 云函数 getDramaList
 * 剧集列表 / 分类 / 搜索。公开读数据，但仍在此统一收口，便于后续接入缓存与运营配置。
 * 入参：{ category, keyword, page, pageSize }
 * 返回：{ ok, data: { list, total, hasMore, categories } }
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

const MAX_PAGE_SIZE = 20;
const DEFAULT_PAGE_SIZE = 10;

exports.main = async (event) => {
  const page = Math.max(1, parseInt(event.page, 10) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(event.pageSize, 10) || DEFAULT_PAGE_SIZE));
  const category = (event.category || '').trim();
  const keyword = (event.keyword || '').trim();

  try {
    // 分类字典：从 dramas 聚合去重，避免硬编码
    const catAgg = await db.collection('dramas').aggregate()
      .unwind('$categories')
      .group({ _id: '$categories' })
      .end();
    const categories = ['全部'].concat(
      (catAgg.list || []).map(x => x._id).filter(Boolean).sort()
    );

    // 组装查询条件：分类与关键词用 _.and 组合
    const conditions = [];
    if (category && category !== '全部') {
      conditions.push({ categories: category });
    }
    if (keyword) {
      const reg = db.RegExp({
        regexp: keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        options: 'i'
      });
      conditions.push(_.or([
        { title: reg },
        { description: reg },
        { categories: reg }
      ]));
    }
    const where = conditions.length === 0 ? {} : _.and(conditions);

    // 注意：云函数分页单次 limit 上限 100，pageSize 已限制在 20
    const query = db.collection('dramas').where(where);
    const countRes = await query.count();
    const total = countRes.total || 0;

    const listRes = await query
      .orderBy('hot', 'desc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get();

    return {
      ok: true,
      data: {
        list: listRes.data || [],
        total,
        hasMore: page * pageSize < total,
        categories
      }
    };
  } catch (err) {
    console.error('[getDramaList] 失败', err);
    return { ok: false, message: '剧集列表查询失败：' + (err && err.message ? err.message : '未知错误') };
  }
};

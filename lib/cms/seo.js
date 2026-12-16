const COMMUNITY = /コミュニティ|仲間|サークル|グループラン|ランニングクラブ|ランクラブ|一人参加|ひとり参加|朝活|ラン友|ランニングチーム/;
const BRAND = /hinode|ヒノデ|ひので/i;
const PUBLIC_PATH = /^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*)?$/;
const isPublic = path => typeof path === 'string' && PUBLIC_PATH.test(path) && !/^\/(?:api|admin|media|preview)(?:\/|$)/.test(path);

function advice(row) {
    if (!row.current || row.current.impressions < 100) return 'データを蓄積';
    if (row.previous?.clicks >= 10 && row.delta <= -5 && row.current.clicks <= row.previous.clicks * 0.75) {
        return '減少した検索語と順位を確認';
    }
    if (row.current.position <= 10 && row.current.ctr < 0.02 && row.current.impressions >= 300) {
        return '検索意図と見出しを照合';
    }
    if (row.current.position > 5 && row.current.position <= 15) return '不足する情報と内部リンクを確認';
    return '経過観察';
}

export function buildSeoReport({ current, previous }, articles, organic = null) {
    const index = list => new Map(list.map(row => [row.path, row]));
    const now = index(current.pages);
    const before = index(previous.pages);
    const published = new Map(articles.filter(a => a.status === 'published').map(a => ['/blog/' + a.id, a]));
    const pages = [...new Set([...now.keys(), ...before.keys(), ...published.keys()])].filter(isPublic).map(path => {
        const article = published.get(path);
        const row = {
            path, title: article?.title || path, articleId: article?.id,
            updated: article?.updatedAt, current: now.get(path) || null, previous: before.get(path) || null,
            journey: organic?.[path] || null,
        };
        row.delta = (row.current?.clicks || 0) - (row.previous?.clicks || 0);
        return { ...row, advice: advice(row) };
    }).sort((a, b) => (b.current?.clicks || 0) - (a.current?.clicks || 0));

    const old = new Map(previous.queries.map(q => [q.query, q]));
    const seen = new Map(current.queries.map(q => [q.query, q]));
    const queries = [...new Set([...seen.keys(), ...old.keys()])].map(query => {
        const a = seen.get(query);
        const b = old.get(query);
        return {
            query, page: a?.page || b.page, community: COMMUNITY.test(query), brand: BRAND.test(query),
            current: a || null, previous: b || null,
        };
    }).filter(item => isPublic(item.page))
        .sort((a, b) => (b.current?.impressions || 0) - (a.current?.impressions || 0));
    const summary = ({ startDate, endDate, totals }) => ({ startDate, endDate, ...totals });
    return { current: summary(current), previous: summary(previous), pages, queries, gaAvailable: !!organic };
}

export function validReview(input) {
    return isPublic(input?.path) && ['published', 'review', 'watch'].includes(input?.status)
        && ['evidence', 'action', 'followup'].every(k => typeof input[k] === 'string'
            && input[k].trim().length > 0 && input[k].length <= 500);
}

export async function listReviews(db) {
    const { results } = await db.prepare('SELECT * FROM seo_reviews ORDER BY created DESC LIMIT 80').all();
    return results;
}

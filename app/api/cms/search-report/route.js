import { fail, json, readJson, requireAdminRequest } from '@/lib/cms/http';
import { buildSeoReport, listReviews, validReview } from '@/lib/cms/seo';
import { fetchOrganicJourney } from '@/lib/googleAnalytics';
import { fetchSearchComparison, fetchArticleReport, fetchQueryStats, fetchSearchConsoleReport } from '@/lib/searchConsole';
import { getDatabase } from '@/lib/cloudflareEnv';
import { listArticlesForAdmin } from '@/lib/cms/articles';

export const dynamic = 'force-dynamic';

// 鍵は Worker 内に残す。管理者だけがこのドメインの定型集計を取得できる。
export async function POST(request) {
    const denied = await requireAdminRequest(request);
    if (denied) return denied;
    const input = await readJson(request);
    const days = input?.days;
    if (!Number.isInteger(days) || days < 1 || days > 180) return fail(400, '期間は1〜180日です。');
    const options = { days, siteUrl: 'sc-domain:hinode-run.com' };
    try {
        switch (input.report) {
            case 'review': {
                const db = await getDatabase();
                if (!db) return fail(503, '記録先がありません。');
                const note = input.note;
                if (!validReview(note)) return fail(400, '改善記録の項目を確認してください。');
                const created = new Date().toISOString();
                await db.prepare('INSERT INTO seo_reviews (created, path, status, evidence, action, followup) VALUES (?, ?, ?, ?, ?, ?)')
                    .bind(created, note.path, note.status, note.evidence, note.action, note.followup).run();
                return json({ ok: true, created });
            }
            case 'growth': {
                const db = await getDatabase();
                const [search, articles, history] = await Promise.all([
                    fetchSearchComparison(options), db ? listArticlesForAdmin(db) : [], db ? listReviews(db) : [],
                ]);
                const { startDate, endDate } = search.current;
                const journey = await fetchOrganicJourney({ startDate, endDate }).catch(() => null);
                return json({ ...buildSeoReport(search, articles, journey), history });
            }
            case 'queries':
                return json(await fetchQueryStats(options));
            case 'overview':
                return json(await fetchSearchConsoleReport({ ...options, minImpressions: Number(input.min) || 0 }));
            case 'articles': {
                const db = await getDatabase();
                const articles = db ? await listArticlesForAdmin(db) : [];
                return json(await fetchArticleReport({ ...options, articles, targets: input.targets || {} }));
            }
            default:
                return fail(400, '集計の種類が不明です。');
        }
    } catch (error) {
        const status = error.message.match(/(?:API が |失敗しました（)(\d{3})/)?.[1];
        return fail(502, '検索データを取得できませんでした。' + (status ? ' Google HTTP ' + status : ''));
    }
}

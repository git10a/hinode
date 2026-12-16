import { existsSync } from 'node:fs';

// ローカルの鍵がない場合だけ、既存の管理者ログインで本番の集計を読む。
export function useCmsReport(env = process.env) {
    const path = env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE || env.GOOGLE_APPLICATION_CREDENTIALS;
    if (path && existsSync(path)) return false;
    if (!path && (env.GOOGLE_ANALYTICS_SERVICE_ACCOUNT_JSON || env.GOOGLE_ANALYTICS_PRIVATE_KEY || env.GOOGLE_PRIVATE_KEY)) return false;
    return Boolean(env.ADMIN_PASSWORD && env.CMS_BASE_URL === 'https://hinode-run.com');
}

export async function cmsReport(query) {
    const origin = 'https://hinode-run.com';
    const headers = { 'Content-Type': 'application/json', Origin: origin };
    const post = (path, body) => fetch(origin + '/api/cms/' + path, {
        method: 'POST', headers, body: JSON.stringify(body), redirect: 'error',
    });
    const login = await post('login', { password: process.env.ADMIN_PASSWORD });
    if (!login.ok) throw Error('管理画面の認証に失敗しました (' + login.status + ')');
    headers.Cookie = login.headers.getSetCookie().map(item => item.split(';')[0]).join('; ');
    const result = await post('search-report', query);
    if (!result.ok) throw Error('CMS 検索レポート ' + result.status + ' ' + (await result.json().catch(() => null))?.error);
    return result.json();
}

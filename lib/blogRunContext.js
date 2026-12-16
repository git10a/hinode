import { getRegularRun } from './regularRuns.js';

const venues = [
    ['kokyo', /皇居|桔梗門|二重橋|半蔵門|hibiya ride/i],
    ['meguro', /目黒川|中目黒|池尻大橋/],
    ['yoyogi', /代々木|織田フィールド|原宿時計塔|runtrip base|nike原宿/i],
    ['komazawa', /駒沢/],
    ['otakanomori', /おおたかの森/],
];

// タイトルを優先。複数会場を比較する記事には全体の日程を案内する。
export function getBlogRunContext(post = {}) {
    for (const field of [post.title, post.description]) {
        const hits = venues.filter(([, pattern]) => pattern.test(field || ''));
        if (hits.length) return hits.length === 1 ? getRegularRun(hits[0][0]) : null;
    }
    return null;
}

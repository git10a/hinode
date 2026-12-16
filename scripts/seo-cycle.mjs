import { readFileSync } from 'node:fs';
import { cmsReport } from './cms-report.mjs';
import { validReview } from '../lib/cms/seo.js';

if (process.env.CMS_BASE_URL !== 'https://hinode-run.com' || !process.env.ADMIN_PASSWORD) {
    throw Error('本番CMSの環境ファイルを指定してください。');
}
const [command = 'report', value] = process.argv.slice(2);
if (command === 'review') {
    const note = JSON.parse(readFileSync(value, 'utf8'));
    if (!validReview(note)) throw Error('記録内容が不正です。');
    console.log(await cmsReport({ report: 'review', days: 28, note }));
} else if (command === 'report' && [7, 28, 90].includes(Number(value || 28))) {
    const report = await cmsReport({ report: 'growth', days: Number(value || 28) });
    if (!report.current?.impressions || !report.previous?.impressions || !report.pages?.length) throw Error('集計不足');
    console.log(JSON.stringify(report));
} else {
    throw Error('report [7|28|90] または review <記録.json> を指定してください。');
}

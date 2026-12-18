import { buildBlogContent, splitArticleLead } from '../lib/blogPosts.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getBlogRunContext } from '../lib/blogRunContext.js';
import { getRelatedBlogPosts, getPostsForTopic } from '../lib/blogTopics.js';
import { REGULAR_RUNS } from '../lib/regularRuns.js';
import { VENUE_GUIDES, finishRange } from '../lib/venueGuides.js';
import { useCmsReport } from '../scripts/cms-report.mjs';

test('目次の前に冒頭の答えを一度だけ表示し、見出しやリンクを壊さない', () => {
    const { html, toc } = buildBlogContent('<p>約2kmです。</p><h2>地図</h2><p>原宿門</p>');
    const { lead, body } = splitArticleLead(html);
    assert.equal(lead, '<p>約2kmです。</p>');
    assert.equal(lead + body, html);
    assert.ok(body.includes('id="' + toc[0].id + '"'));
    for (const source of ['', '<p><a href="/">案内</a></p>', '<figure><img></figure>']) {
        assert.deepEqual(splitArticleLead(source), { lead: '', body: source });
    }
});

test('5会場の案内と、休憩を除いた終了時刻がある', () => {
    for (const run of REGULAR_RUNS) {
        const guide = VENUE_GUIDES[run.id];
        assert.ok(guide.access && guide.baggage && guide.route && guide.links.length);
        assert.match(finishRange(run.timeRaw, guide.minutes), /^\d+:\d\d〜\d+:\d\d$/);
        assert.equal(getBlogRunContext({ title: run.place }), run);
    }
    assert.equal(finishRange('06:30', [30,40]), '7:00〜7:10');
    assert.equal(finishRange('07:15', [12,32]), '7:27〜7:47');
});

test('関連記事は同じ場所を優先し、複数拠点を単一の場所に誤分類しない', () => {
    const article = { id:'a', title:'皇居のロッカー' };
    const other = { id:'b', title:'代々木のロッカー' };
    const same = { id:'c', title:'皇居一周', description:'代々木との違い' };
    const posts = [article, other, same];
    assert.deepEqual(getRelatedBlogPosts(posts, article), [same, other]);
    assert.deepEqual(getPostsForTopic(posts, 'gear-and-facilities'), [article, other]);
    assert.equal(getBlogRunContext({ title:'駒沢と代々木の比較' }), null);
});

test('ローカル鍵がないときのみ、対象を本番CMSに限定して集計する', () => {
    const env = { ADMIN_PASSWORD: 'fixture', CMS_BASE_URL: 'https://hinode-run.com' };
    assert.equal(useCmsReport(env), true);
    assert.equal(useCmsReport({ ...env, CMS_BASE_URL: 'http://localhost:3002' }), false);
    assert.equal(useCmsReport({ ...env, GOOGLE_SERVICE_ACCOUNT_KEY_FILE: 'package.json' }), false);
    assert.equal(useCmsReport({ ...env, ADMIN_PASSWORD: '' }), false);
});

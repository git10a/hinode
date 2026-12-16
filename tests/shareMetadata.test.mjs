import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { articleShareImage, sharePage } from '../lib/shareMetadata.js';
import { REGULAR_RUNS } from '../lib/regularRuns.js';
import { DEFAULT_OG_IMAGE, SITE_URL } from '../lib/site.js';

test('トップ・日程・会場ごとに別の横長画像を OG と X の両方で返す', () => {
    const paths = ['/', '/schedule', '/first-run', '/blog', ...REGULAR_RUNS.map(run => run.detailHref)];
    const urls = new Set();
    for (const path of paths) {
        const result = sharePage(path, { title: '検索用', description: '説明', robots: { index: false } }, { title: '共有用' });
        assert.equal(result.title, '検索用');
        assert.equal(result.robots.index, false);
        assert.equal(result.openGraph.url, SITE_URL + path);
        assert.equal(result.openGraph.title, '共有用');
        assert.equal(result.twitter.card, 'summary_large_image');
        assert.deepEqual(result.openGraph.images, result.twitter.images);
        const [image] = result.twitter.images;
        assert.equal(image.width, 1200);
        assert.equal(image.height, 630);
        assert.ok(existsSync('public' + new URL(image.url).pathname));
        urls.add(image.url);
    }
    assert.equal(urls.size, paths.length);
    assert.ok(urls.has(SITE_URL + DEFAULT_OG_IMAGE));
});

test('CMSの専用画像を最優先にし、サムネイルの更新と画像のない記事にも対応する', () => {
    const post = { id: 'winter-morning-run', thumbnail: { url: '/assets/Kokyo.jpg' } };
    const original = articleShareImage(post);
    assert.ok(existsSync('public' + original.url));
    assert.match(original.url, /winter-morning-run.jpg$/);
    post.thumbnail = { url: '/media/articles/next.jpg', width: 1600, height: 900 };
    assert.deepEqual(articleShareImage(post), post.thumbnail);
    post.ogImage = { url: 'https://images.microcms-assets.io/og.jpg' };
    const { openGraph, twitter } = sharePage('/blog/test', { title: '記事' }, { type: 'article', image: articleShareImage(post) });
    assert.equal(openGraph.type, 'article');
    assert.equal(twitter.images[0].url, post.ogImage.url);
    assert.equal(articleShareImage({}).url, new URL(sharePage('/blog', {}).openGraph.images[0].url).pathname);
});

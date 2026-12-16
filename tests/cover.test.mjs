import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BACKGROUNDS, coverSettings, initialCover, sameCover, shortTitle, validPhoto } from '../lib/cms/cover.js';
import { articleToPost, saveArticle } from '../lib/cms/articles.js';
import { articleShareImage } from '../lib/shareMetadata.js';

test('自動選択は地名に追従し、全候補に元写真がある', () => {
    for (const bg of BACKGROUNDS) {
        assert.ok(existsSync('public' + bg.photo));
        assert.ok(validPhoto(bg.photo));
    }
    const old = coverSettings('皇居ランは何キロ？地図とペースを紹介');
    assert.equal(old.text, '皇居ランは何キロ？');
    assert.equal(old.photo, '/assets/Kokyo.jpg');
    const next = coverSettings('目黒川で走る', initialCover({ thumbnail: { cover: old } }));
    assert.equal(next.photo, '/assets/Meguro.jpg');
    assert.ok(!sameCover(old, next));
    assert.equal(shortTitle('代々木公園を走る｜HINODE'), '代々木公園を走る');
    assert.equal(Array.from(shortTitle('走'.repeat(80))).length, 26);
    assert.ok(!validPhoto('https://example.com/image.jpg'));
    assert.ok(!validPhoto('/media/../admin'));
});

test('見出しと写真が同じなら本文や記事名を変えても固定のカバーを維持する', () => {
    const input = { caption: ' 走る朝。 ', photo: '/assets/Kokyo.jpg', position: 110 };
    const current = coverSettings('記事名', input);
    assert.equal(current.text, '走る朝。');
    assert.equal(current.position, 100);
    assert.ok(sameCover(current, coverSettings('別の記事名', input)));
    assert.ok(!sameCover(current, { ...current, position: 55 }));
    assert.ok(!sameCover(current, { ...current, text: '別の見出し' }));
    assert.ok(!sameCover(current, { ...current, version: 2 }));
});

test('画像設定はサムネイルとともに保存し、再編集でも元写真から生成できる', async () => {
    let row;
    const db = { prepare() { return { bind(...args) {
        return {
            first: async () => row,
            run: async () => { row = { id: args[0], title: args[1], thumbnail: args[7] }; },
        };
    } }; } };
    const title = '明日の朝';
    const cover = coverSettings(title, { caption: '早起き。', position: 26, photo: '/assets/Toyosu.jpg' });
    const thumbnail = { url: '/media/new.jpg', width: 1200, height: 630, cover };
    const { article } = await saveArticle(db, { id: 'test', title, thumbnail });
    assert.deepEqual(article.thumbnail, thumbnail);
    assert.deepEqual(coverSettings(title, initialCover(article)), cover);
    const post = articleToPost(article);
    assert.equal(post.thumbnail.cover, undefined);
    assert.equal(articleShareImage(post).url, thumbnail.url);
});

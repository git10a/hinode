import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSeoReport, validReview } from '../lib/cms/seo.js';

const path = '/blog/abc';
const period = (clicks, query) => ({
    totals: { clicks, impressions: 450 },
    pages: [{path, clicks, impressions:450, ctr:clicks/450, position: 6}],
    queries: [{query, page:path, clicks}],
});

test('比較はページ単位。参加関連の検索と記事ごとの増減を分ける', () => {
    const data = buildSeoReport({current:period(6,'東京 ランコミュニティ'),previous:period(16,'皇居の距離')},
        [{id:'abc',title:'朝ラン',status:'published'},{id:'secret',status:'draft'}],{[path]:{sessions:3,views:1}});
    assert.equal(data.pages.length,1);
    assert.equal(data.pages[0].delta,-10);
    assert.match(data.pages[0].advice,/減少/);
    assert.equal(data.pages[0].journey.views,1);
    assert.equal(data.queries.find(q => q.community).previous,null);
    assert.equal(data.queries.find(q => !q.community).current,null);
});

test('GA4取得不可は欠損として扱い、非公開URLを表示しない', () => {
    const current = period(5,'朝ラン');
    current.pages.push({path:'/admin'},{path:'//elsewhere.com'},{path:'/preview/token'});
    const report=buildSeoReport({current,previous:period(6,'朝ラン')},[]);
    assert.equal(report.gaAvailable,false);
    assert.equal(report.pages.length,1);
    assert.equal(report.pages[0].journey,null);
    assert.match(report.pages[0].advice,/見出し/);
});

test('改善記録はサイト内の公開用パスと根拠、内容、検証方法が必須', () => {
    const note={path:'/cities/tokyo',status:'watch',evidence:'集計済',action:'保留',followup:'再確認'};
    assert.ok(validReview(note));
    assert.ok(validReview({...note,path:'/'}));
    for(const patch of [{path:'//example.org'},{path:'/admin/login'},{evidence:''},{action:'a'.repeat(501)},{status:'ok'}]){
        assert.ok(!validReview({...note,...patch}));
    }
});

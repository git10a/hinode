import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeBlogPost, normalizeBlogPostForSeason } from '../lib/blogContentUpdates.js';
import COURSE_GUIDES from '../lib/courseGuides.js';
import { DAY_LABELS_JP } from '../lib/jstDate.js';
import {
    CONCURRENT_RUN_GROUPS,
    FIRST_CHOICE_RUN,
    REGULAR_RUNS,
    RUN_PLACES_BY_REGION_LABEL,
    RUN_PLACES_LABEL,
    SCHEDULE_SEASON,
    describeStartTimes,
    findUpcomingEventForRun,
    getConcurrentRuns,
    getRegularRun,
    getNextRunStart,
    getRunByEventTitle,
    getRunForEvent,
} from '../lib/regularRuns.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// 静的ファイルは lib/regularRuns.js と連動しない。季節の切り替え（SCHEDULE_SEASON）で
// 開始時刻が変わったとき、直し忘れたファイルをここで検出する。
for (const file of ['press-kit.md', 'public/hinode-press-kit.md']) {
    test(`${file}: 開催表の時刻が定例ランと一致する`, () => {
        const text = read(file);
        assert.match(text, /開始5分前に集合場所へ/);
        assert.doesNotMatch(text, /集合時間の5分前|雨天のみ中止/);
        for (const run of REGULAR_RUNS) {
            const row = `| ${DAY_LABELS_JP[run.dayOfWeek]} | ${run.timeLabel}〜 | ${run.place} |`;
            assert.ok(text.includes(row), `「${row}」の行がありません`);
        }
    });
}

test('public/llms.txt: 定期開催の時刻が定例ランと一致する', () => {
    const text = read('public/llms.txt');
    for (const run of REGULAR_RUNS) {
        const line = `- ${run.day} ${run.timeRaw}: ${run.place}（`;
        assert.ok(text.includes(line), `「${line}…」の行がありません`);
    }
    const guidance = `${FIRST_CHOICE_RUN.dayTimeLabel}の${FIRST_CHOICE_RUN.name}を第一候補`;
    assert.ok(text.includes(guidance), `「${guidance}」の案内がありません`);
});

test('定例コースの集合案内は各会場の開始5分前で統一する', () => {
    for (const course of COURSE_GUIDES.filter(c => c.hinode)) {
        const run = getRegularRun(course.hinode.runId);
        assert.equal(course.hinode.schedule, `${run.day} ${run.timeRaw}`);
        assert.equal(course.hinode.meeting, `開始5分前に${run.meetingShort}に集合`);
        if (run.id === 'komazawa') {
            assert.ok(course.faq.some(({ a }) => a.includes(`${run.timeLabel}スタートです。5分前に${run.meetingShort}に集合`)));
        }
    }
});

test('開始時刻が同じ回をまとめて説明する', () => {
    const expected = {
        standard: '水曜の皇居ランと木曜の目黒川ランは6:30、日曜の代々木公園ラン・駒沢公園ラン・おおたかの森ランは7:30',
        summer: '水曜の皇居ランと木曜の目黒川ランは6:00、日曜の代々木公園ラン・駒沢公園ラン・おおたかの森ランは7:15',
    };
    assert.equal(describeStartTimes(), expected[SCHEDULE_SEASON]);
});

test('日曜の拠点は、イベント名の場所で見分ける', () => {
    const yoyogi = getRegularRun('yoyogi');
    const komazawa = getRegularRun('komazawa');
    const events = [
        { eventId: '1', title: 'HINODE 代々木公園ラン', dayOfWeek: 0 },
        { eventId: '2', title: 'HINODE 駒沢公園ラン', dayOfWeek: 0 },
        { eventId: '3', title: 'HINODE 皇居ラン', dayOfWeek: 3 },
    ];
    assert.equal(findUpcomingEventForRun(events, yoyogi).eventId, '1');
    assert.equal(findUpcomingEventForRun(events, komazawa).eventId, '2');
    assert.equal(findUpcomingEventForRun(events, getRegularRun('kokyo')).eventId, '3');
});

test('かっこ書きでほかの拠点に触れているイベント名でも、先頭の場所で見分ける', () => {
    // Stravaに実際に立っているイベント名（2026年11月時点）
    const events = [
        { eventId: 'o', title: 'おおたかの森で日の出ラン（代々木・駒沢同時開催）', dayOfWeek: 0 },
        { eventId: 'k', title: '駒沢公園で日の出ラン（代々木・おおたかの森も同時開催）', dayOfWeek: 0 },
        { eventId: 'y', title: '代々木公園で日の出ラン（駒沢も同時開催）', dayOfWeek: 0 },
    ];
    assert.equal(findUpcomingEventForRun(events, getRegularRun('yoyogi')).eventId, 'y');
    assert.equal(findUpcomingEventForRun(events, getRegularRun('komazawa')).eventId, 'k');
    assert.equal(findUpcomingEventForRun(events, getRegularRun('otakanomori')).eventId, 'o');
    // 半角かっこでも同じ
    assert.equal(getRunByEventTitle('おおたかの森で日の出ラン (代々木・駒沢同時開催)').id, 'otakanomori');
    assert.equal(getRunByEventTitle('朝活イベント'), null);
});

test('日曜は3拠点の同時開催として扱う', () => {
    const sunday = ['yoyogi', 'komazawa', 'otakanomori'];
    assert.deepEqual(CONCURRENT_RUN_GROUPS.map((runs) => runs.map((run) => run.id)), [sunday]);
    assert.deepEqual(getConcurrentRuns(getRegularRun('komazawa')).map((run) => run.id), ['yoyogi', 'otakanomori']);
    assert.deepEqual(getConcurrentRuns(getRegularRun('kokyo')), []);
    assert.equal(RUN_PLACES_LABEL, '皇居・目黒川・代々木公園・駒沢公園・流山おおたかの森');
    assert.equal(RUN_PLACES_BY_REGION_LABEL, '東京の皇居・目黒川・代々木公園・駒沢公園と、千葉の流山おおたかの森');
});

test('場所が読み取れない日曜のイベントは代々木公園の回として扱い、駒沢には割り当てない', () => {
    const events = [{ eventId: '1', title: 'HINODE Sunday Run', dayOfWeek: 0 }];
    assert.equal(getRunForEvent(events[0]).id, 'yoyogi');
    assert.equal(findUpcomingEventForRun(events, getRegularRun('komazawa')), null);
    assert.equal(getRunForEvent({ title: '企画ラン', dayOfWeek: 6 }), null);
});

test('開始日が先の定例ランは、開始日の回を次回として返す', () => {
    const komazawa = getRegularRun('komazawa');
    assert.equal(new Date(`${komazawa.startsOn}T00:00:00+09:00`).getUTCDay(), 6, '開始日は日曜（JST）にする');
    assert.equal(komazawa.startsOnLabel, '2026年11月22日（日）');

    const startOf = (now) => getNextRunStart(komazawa, new Date(now)).toISOString();
    const first = new Date(`2026-11-22T${komazawa.timeRaw}:00+09:00`).toISOString();
    const second = new Date(`2026-11-29T${komazawa.timeRaw}:00+09:00`).toISOString();
    // 開始日より前は、手前の日曜（11/15）を飛ばして初回を返す
    assert.equal(startOf('2026-11-14T12:00:00+09:00'), first);
    assert.equal(startOf('2026-11-21T23:00:00+09:00'), first);
    // 開始日を過ぎたら、ほかの定例ランと同じく次の日曜へ進む
    assert.equal(startOf('2026-11-22T12:00:00+09:00'), second);

    // 開始日を持たない定例ランは、これまでどおり直近の回を返す
    const yoyogi = getRegularRun('yoyogi');
    assert.equal(
        getNextRunStart(yoyogi, new Date('2026-11-14T12:00:00+09:00')).toISOString(),
        new Date(`2026-11-15T${yoyogi.timeRaw}:00+09:00`).toISOString()
    );
});

test('ブログ記事の時刻は、サマータイム中だけ夏季の時刻へ読み替える', () => {
    const post = { id: 'dxjmqoqs5rz', content: '7時半スタート。5分前に集合。' };
    assert.equal(normalizeBlogPostForSeason(post, 'standard'), post);
    assert.equal(normalizeBlogPostForSeason(post, 'summer').content, '7時15分スタート。5分前に集合。');
    assert.deepEqual(normalizeBlogPost(post), normalizeBlogPostForSeason(post, SCHEDULE_SEASON));
});

test('読み替えの対象でない記事は、どの季節でもそのまま返す', () => {
    const post = { id: 'not-listed', content: '朝6時半に集合' };
    assert.equal(normalizeBlogPostForSeason(post, 'standard'), post);
    assert.equal(normalizeBlogPostForSeason(post, 'summer'), post);
    assert.equal(normalizeBlogPostForSeason(null, 'summer'), null);
});

test('テレビ紹介記事から廃止した集合の目印だけを除く', () => {
    const post = {
        id: 'kl53e9-e3_z',
        content: '<p>集合場所</p><p>背中に「HINODE」と書かれた黒いTシャツを着たスタッフが目印です。</p><p>夏のTシャツ</p>',
    };
    for (const season of ['standard', 'summer']) {
        assert.equal(normalizeBlogPostForSeason(post, season).content, '<p>集合場所</p><p>夏のTシャツ</p>');
    }
});

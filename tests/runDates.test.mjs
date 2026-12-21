import test from 'node:test';
import assert from 'node:assert/strict';
import { upcomingRuns, runWeek, stravaUrl } from '../lib/runDates.js';

const now = Date.parse('2026-12-12T10:00:00+09:00');
const weekly = (time = now, events = []) => runWeek(time, upcomingRuns(time, events)).items;

test('Sunday venues use separate Strava links and one local time', () => {
    const runs = weekly();
    assert.deepEqual(runs.map(r => r.id), ['yoyogi', 'komazawa', 'otakanomori', 'kokyo', 'meguro']);
    assert.deepEqual(runs.map(r => r.time), ['07:30', '07:30', '07:30', '06:30', '06:30']);
    assert.equal(new Set(runs.map(stravaUrl)).size, 5);
    assert.equal(runs[0].date, '2026-12-13');
    assert.equal(runs[0].weekday, '日');
});

test('rolls over at departure, in Tokyo even when server time is UTC', () => {
    const start = Date.parse('2026-12-12T22:30:00Z');
    assert.equal(weekly(start - 1)[0].id, 'yoyogi');
    assert.equal(weekly(start)[0].id, 'kokyo');
    assert.equal(weekly(start).at(-1).date, '2026-12-20');
});

test('four weekly pages cover distinct dates across New Year', () => {
    const time = Date.parse('2026-12-23T06:30:00+09:00');
    const runs = upcomingRuns(time);
    const weeks = [0,1,2,3].map(n => runWeek(time, runs, n));
    assert.deepEqual(weeks.map(w => w.newYearBreak), [true, true, true, false]);
    assert.deepEqual(weeks.map(w => w.items.length), [4, 0, 4, 5]);
    assert.equal(new Set(weeks.flatMap(w => w.items.map(r => r.id + r.date))).size, 13);
    assert.equal(runs[0].date, '2026-12-24');
    assert.equal(runs[0].id, 'meguro');
    assert.deepEqual(runs.filter(r => r.date === '2027-01-10').map(r => r.id), ['yoyogi', 'komazawa', 'otakanomori']);
    assert.equal(runs.at(-1).date, '2027-01-20');
});

test('Dec 27 uses the usual Sunday order and meeting points until departure', () => {
    const start = Date.parse('2026-12-27T07:30:00+09:00');
    const runs = weekly(start - 1);
    assert.deepEqual(runs.map(r => [r.id, r.start, r.meetingPlace]), [
        ['yoyogi', start, '代々木公園 原宿門前の時計塔'],
        ['komazawa', start, '駒沢オリンピック公園 チリリン広場の自販機前'],
        ['otakanomori', start, '流山おおたかの森駅 改札口のミスタードーナツ前'],
    ]);
    assert.equal(upcomingRuns(start)[0].date, '2027-01-10');
});

test('only the three confirmed runs bypass the break, even with partial Strava data', () => {
    const time = Date.parse('2026-12-24T06:30:00+09:00');
    const [yoyogi, komazawa, chiba] = weekly();
    const events = [
        { eventId: '123', title: '特別ラン', startAt: '2026-12-24T15:00:00Z' },
        { eventId: chiba.eventId, startAt: '2026-12-26T22:30:00Z' },
        { eventId: yoyogi.eventId, startAt: '2026-12-26T22:30:00Z' },
        { eventId: '234', title: '特別ラン', startAt: '2026-12-26T22:30:00Z' },
        { eventId: chiba.eventId, startAt: '2027-01-02T22:30:00Z' },
        { eventId: '456', title: '特別ラン', startAt: '2027-01-09T14:59:59Z' },
        { eventId: komazawa.eventId, startAt: '2027-01-09T22:30:00Z' },
    ];
    const runs = upcomingRuns(time, events);
    assert.deepEqual(runs.slice(0, 3).map(r => [r.date, r.id]), [
        ['2026-12-27', 'yoyogi'], ['2026-12-27', 'komazawa'], ['2026-12-27', 'otakanomori'],
    ]);
    assert.equal(runs[3].date, '2027-01-10');
    events.push({ eventId: komazawa.eventId, title: '雨天中止', startAt: '2026-12-26T22:30:00Z' });
    assert.deepEqual(weekly(time, events).map(r => r.id), ['yoyogi', 'otakanomori']);
});

test('live changes and skipped dates affect only the correct venue', () => {
    const [yoyogi, komazawa, chiba] = weekly();
    const events = [
        { eventId: yoyogi.eventId, startAt: '2026-12-13T08:10:00+09:00' },
        { eventId: komazawa.eventId, startAt: '2026-12-20T07:30:00+09:00' },
        { eventId: chiba.eventId, startAt: '2026-12-13T07:30:00+09:00', title: '雨天中止' },
        { eventId: '123', title: '特別ラン', startAt: '2026-12-14T06:00:00+09:00' },
    ];
    const runs = weekly(now, events);
    assert.deepEqual(runs.map(r => r.eventId), [yoyogi.eventId, '123', ...weekly().slice(3).map(r => r.eventId)]);
    assert.equal(runs[0].time, '08:10');
});

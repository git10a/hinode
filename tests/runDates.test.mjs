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
    const weeks = [0,1,2,3].map(n => runWeek(time, runs, n).items);
    assert.deepEqual(weeks.map(items => items.length), [5,5,5,5]);
    assert.equal(new Set(weeks.flat().map(r => r.id + r.date)).size, 20);
    assert.equal(weeks.at(-1).at(-1).date, '2027-01-20');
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

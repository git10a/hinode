import { DAY_LABELS_JP as WEEKDAYS } from './jstDate.js';
import { REGULAR_RUNS, getRunByEventTitle } from './regularRuns.js';

export const DAY = 86400000;
const JST = 9 * 3600000;
const BREAK_START = '2026-12-25';
const RESUME_DATE = '2027-01-10';

function isYearEndRun(date, id) {
    return date === '2026-12-27' && ['yoyogi', 'komazawa', 'otakanomori'].includes(id);
}

function overlapsNewYearBreak(from, until = from) {
    return from < RESUME_DATE && until >= BREAK_START;
}

const pad = (n) => String(n).padStart(2, '0');

export function localParts(ms) {
    const date = new Date(ms + JST);
    return {
        date: date.toISOString().slice(0, 10),
        label: (date.getUTCMonth() + 1) + '/' + date.getUTCDate(),
        weekday: WEEKDAYS[date.getUTCDay()],
        time: pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes()),
    };
}

export function matchVenue(event) {
    return REGULAR_RUNS.find((run) => run.eventId === String(event.eventId))
        || getRunByEventTitle(event.title, REGULAR_RUNS.filter(run => run.dayOfWeek === event.dayOfWeek));
}

export function upcomingRuns(now, events = [], weeks = 4) {
    const today = Math.floor((now + JST) / DAY) * DAY - JST;
    const end = today + (weeks * 7 + 1) * DAY;
    const runs = [];
    const listed = new Set();
    const lastListing = new Map();
    for (const event of events) {
        const start = Date.parse(event.startAt);
        if (!Number.isFinite(start)) continue;
        const venue = matchVenue(event);
        const local = localParts(start);
        if (venue) {
            const key = venue.id + local.date;
            if (listed.has(key)) continue;
            listed.add(key);
            lastListing.set(venue.id, Math.max(lastListing.get(venue.id) || 0, start));
        }
        if (start <= now || start >= end || /中止|cancelled/i.test(event.title)) continue;
        const info = venue || { place: event.title, meetingShort: event.address || 'Stravaで詳細を確認' };
        runs.push({ ...info, start, ...local, eventId: event.eventId });
    }
    // Fill gaps within a series only for the confirmed year-end runs.
    // Explicit listings (including cancellations) always take precedence.
    for (const run of REGULAR_RUNS) {
        const offset = (run.dayOfWeek - new Date(today + JST).getUTCDay() + 7) % 7;
        for (let w = 0; w <= weeks; w++) {
            const date = localParts(today + (offset + w * 7) * DAY).date;
            const start = Date.parse(date + 'T' + run.timeRaw + ':00+09:00');
            if (start <= now || start >= end || listed.has(run.id + date)) continue;
            if (start <= lastListing.get(run.id) && !isYearEndRun(date, run.id)) continue;
            runs.push({ ...run, start, ...localParts(start) });
        }
    }
    // Keep simultaneous venues in the same order even when Strava reorders events.
    const order = REGULAR_RUNS.map(run => run.id);
    return runs
        .filter(run => !overlapsNewYearBreak(run.date) || isYearEndRun(run.date, run.id))
        .sort((a, b) => a.start - b.start || order.indexOf(a.id) - order.indexOf(b.id));
}

export function runWeek(now, runs, week = 0) {
    // After today's last start, include the same weekday next week instead.
    const today = localParts(now).date;
    const start = now + (week * 7 + (runs[0]?.date === today ? 0 : 1)) * DAY;
    const from = localParts(start);
    const until = localParts(start + 6 * DAY);
    return {
        from, until,
        newYearBreak: overlapsNewYearBreak(from.date, until.date),
        items: runs.filter(run => run.date >= from.date && run.date <= until.date),
    };
}

export function stravaUrl(run) {
    return 'https://www.strava.com/clubs/1772485/group_events/' + run.eventId;
}

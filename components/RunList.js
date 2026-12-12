'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import Link from './SiteLink';
import { Arrow, Pin } from './Marks';
import { runWeek, upcomingRuns, stravaUrl } from '../lib/runDates';
import { REGULAR_RUNS } from '../lib/regularRuns';
import styles from './RunList.module.css';

function useClock(initialTime) {
    const [time, setTime] = useState(initialTime);
    useEffect(() => {
        const tick = () => setTime(Date.now());
        tick();
        const timer = setInterval(tick, 30000);
        document.addEventListener('visibilitychange', tick);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', tick);
        };
    }, []);
    return time;
}

function RunRow({ run }) {
    const regular = Boolean(run.id);
    const Tag = regular ? Link : 'a';
    const props = regular ? { href: run.detailHref + '?date=' + run.date }
        : { href: stravaUrl(run), target: '_blank', rel: 'noopener noreferrer' };
    return (
        <Tag {...props} className={styles.row} id={run.id}>
            <div className={styles.thumb}>
                <Image src={run.id ? '/assets/thumb-' + run.id + '.webp' : '/assets/komazawa.jpg'} alt="" width={200} height={125} unoptimized />
            </div>
            <div className={styles.info}>
                <strong>{run.place}</strong>
                <span><Pin />{run.meetingShort}</span>
            </div>
            <span className={styles.distance}>{run.distance || 'Strava'}</span>
            <span className={styles.arrow}><Arrow direction={regular ? 'right' : 'out'} size={20} /></span>
        </Tag>
    );
}

export function ScheduleList(props) {
    const search = useSearchParams();
    const week = /^[1-3]$/.test(search.get('week')) ? Number(search.get('week')) : 0;
    const venue = REGULAR_RUNS.find(run => run.id === search.get('venue'))?.id || '';

    function update(nextWeek, nextVenue) {
        const url = new URL(window.location.href);
        url.hash = '';
        if (nextWeek) url.searchParams.set('week', nextWeek);
        else url.searchParams.delete('week');
        if (nextVenue) url.searchParams.set('venue', nextVenue);
        else url.searchParams.delete('venue');
        window.history.replaceState(null, '', url.pathname + url.search);
    }

    return <RunList {...props} full week={week} venue={venue} onChange={update} />;
}

export default function RunList({ events, initialTime, full = false, week = 0, venue = '', onChange }) {
    const now = useClock(initialTime);
    const { from, until, items } = runWeek(now, upcomingRuns(now, events), week);
    const groups = new Map();
    for (const run of items) {
        if (venue && venue !== run.id) continue;
        if (!groups.has(run.start)) groups.set(run.start, []);
        groups.get(run.start).push(run);
    }
    return (
        <>
            {full && (
                <div className={styles.controls}>
                    <div>
                        <button type="button" aria-label="前の7日間" disabled={!onChange || week === 0} onClick={() => onChange(week - 1, venue)}><Arrow direction="left" size={18} /></button>
                        <strong aria-live="polite">{from.label} – {until.label}</strong>
                        <button type="button" aria-label="次の7日間" disabled={!onChange || week === 3} onClick={() => onChange(week + 1, venue)}><Arrow size={18} /></button>
                    </div>
                    <select disabled={!onChange} aria-label="開催場所" value={venue} onChange={(event) => onChange(week, event.target.value)}>
                        <option value="">すべての場所</option>
                        {REGULAR_RUNS.map((run) => <option key={run.id} value={run.id}>{run.place}</option>)}
                    </select>
                </div>
            )}
            <div className={styles.list}>
                {[...groups.values()].map((runs, index, entries) => {
                    const { start, label, weekday, time, date } = runs[0];
                    const newDay = index > 0 && entries[index - 1][0].date !== date;
                    return (
                        <section key={start} className={styles.group} data-new-day={newDay}>
                            <h3>
                                <time dateTime={date + 'T' + time + ':00+09:00'}>
                                    <span>{label}<small data-sunday={weekday === '日'}>{weekday}</small></span>
                                    <span>{time}</span>
                                </time>
                            </h3>
                            <div>{runs.map((run) => <RunRow key={run.eventId} run={run} />)}</div>
                        </section>
                    );
                })}
                {!groups.size && <p>この期間に該当する予定はありません。</p>}
            </div>
            <div className={styles.weather}>予定の変更や雨天中止は
                <a href="https://www.instagram.com/hinode_run/" target="_blank" rel="noopener noreferrer">Instagram</a>または
                <a href="https://www.strava.com/clubs/hinode" target="_blank" rel="noopener noreferrer">Strava</a>でご確認ください。
            </div>
        </>
    );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import admin from '@/components/admin/admin.module.css';
import styles from './seo.module.css';

const num = n => n == null ? '—' : n.toLocaleString('ja-JP');
const pct = n => n == null ? '—' : (100 * n).toFixed(1) + '%';
const rank = n => n ? n.toFixed(1) : '—';
const signed = n => (n > 0 ? '+' : '') + num(n);
const status = { published: '公開済み', review: '確認待ち', watch: '経過観察' };
const filters = ['参加を探す検索語', 'ページ別', '伸びたページ', '減ったページ', '低クリック率', '新しい検索語', '全検索語'];

function History({ items }) {
    if (!items.length) return null;
    return (
        <details className={styles.history} open>
            <summary>AIの改善記録</summary>
            {items.map(item => (
                <article key={item.created + item.path}>
                    <small>{new Date(item.created).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' })}　{status[item.status]}　<a href={item.path}>{item.path}</a></small>
                    <h3>{item.action}</h3>
                    <p>{item.evidence}</p>
                    <p>次の確認　{item.followup}</p>
                </article>
            ))}
        </details>
    );
}

function Report({ data }) {
    const [tab, setTab] = useState(filters[0]);
    const [term, setTerm] = useState('');
    const [limit, setLimit] = useState(30);
    const { current, previous, pages, queries } = data;
    const pageMode = !tab.includes('検索語');
    const entries = pageMode ? pages : queries;
    const rows = entries.filter(row => {
        if (![row.query, row.title, row.page, row.path].join(' ').toLowerCase().includes(term.toLowerCase().trim())) return false;
        switch (tab) {
            case '参加を探す検索語': return row.community;
            case '伸びたページ': return row.delta > 0;
            case '減ったページ': return row.delta < 0;
            case '低クリック率': return row.current?.impressions >= 300 && row.current.ctr < 0.02 && row.current.position <= 10;
            case '新しい検索語': return !row.previous && row.current && !row.brand;
            default: return true;
        }
    });
    if (tab === '伸びたページ' || tab === '減ったページ') rows.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
    const measured = data.gaAvailable && current.startDate > '2026-12-16';
    return (
        <>
            <p className={styles.dates}>{current.startDate} 〜 {current.endDate}　／　前期 {previous.startDate} 〜 {previous.endDate}</p>
            <div className={styles.metrics}>
                {[[ 'clicks', 'クリック', num ], [ 'impressions', '表示', num ], [ 'ctr', 'クリック率', pct ], [ 'position', '平均順位', rank ]].map(([key, label, format]) => (
                    <div key={key}>{label}<strong>{format(current[key])}</strong>前期 {format(previous[key])}</div>
                ))}
            </div>
            <History items={data.history} />
            <div className={styles.filters}>
                {filters.map(name => <button type="button" key={name} aria-pressed={name === tab}
                    onClick={() => { setTab(name); setLimit(30); setTerm(''); }}>{name}</button>)}
            </div>
            <div className={styles.search}>
                <input type="search" aria-label="絞り込み" placeholder="検索語・記事名・URLで絞り込み" value={term}
                    onChange={e => { setTerm(e.target.value); setLimit(30); }} />
                <span>{num(rows.length)}件</span>
            </div>
            {pageMode && <p className={styles.note}>自然検索で始まったセッションのうち、集合場所を表示した割合と地図を開いた割合です。現地の参加人数は含みません。
                {!data.gaAvailable ? ' GA4を取得できませんでした。' : !measured && ' 参加の計測は2026年12月16日開始。全期間が揃うまで率は非表示です。'}</p>}
            {!pageMode && <p className={styles.note}>検索語ごとに最も表示されたページを掲載。前期の行がない場合は「—」で表示します。匿名化や複数ページの表示により、合計はサイト全体と異なります。</p>}
            <div className={admin.tableWrap}>
                <table className={admin.table}>
                    <thead><tr>
                        <th>{pageMode ? 'ページ' : '検索語と主なページ'}</th><th>クリック</th><th>表示</th><th>CTR</th><th>平均順位</th>
                        {pageMode && <><th>自然検索</th><th>会場表示</th><th>地図</th><th>確認すること</th></>}
                    </tr></thead>
                    <tbody>
                        {rows.slice(0, limit).map(row => (
                            <tr key={row.path || row.query}>
                                <td className={styles.name}>
                                    <a className={admin.titleLink} href={row.path || row.page}>{row.title || row.query}</a>
                                    <span className={admin.subText}>{row.page || (row.articleId && row.path)}
                                        {row.articleId && <Link href={'/admin/articles/' + row.articleId}>　編集</Link>}
                                    </span>
                                </td>
                                {[[ 'clicks', num ], [ 'impressions', num ], [ 'ctr', pct ], [ 'position', rank ]].map(([key, format]) => (
                                    <td className={admin.nowrap} key={key}>{format(row.current?.[key])}
                                        <span className={admin.subText}>前 {format(row.previous?.[key])}</span>
                                        {pageMode && key === 'clicks' && row.delta !== 0 && row.current && row.previous && <small>{signed(row.delta)}</small>}
                                    </td>
                                ))}
                                {pageMode && <>
                                    <td>{num(row.journey?.sessions)}</td>
                                    {['views','maps'].map(k => <td key={k}>{measured && row.journey?.sessions ? pct(row.journey[k] / row.journey.sessions) : '—'}</td>)}
                                    <td className={styles.advice}>{row.advice}</td>
                                </>}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!rows.length && <p className={admin.empty}>該当するデータはありません。</p>}
            </div>
            {rows.length > limit && <button type="button" className={admin.secondaryButton} onClick={() => setLimit(limit + 50)}>続きを表示</button>}
        </>
    );
}

export default function GrowthReport() {
    const [days, setDays] = useState(28);
    const [attempt, setAttempt] = useState(0);
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => {
        const ctrl = new AbortController();
        fetch('/api/cms/search-report', {
            method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ days, report: 'growth' }),
        }).then(async res => {
            const result = await res.json();
            if (!res.ok) throw Error(result.error);
            if (!ctrl.signal.aborted) setData(result);
        }).catch(err => { if (!ctrl.signal.aborted) setError(err.message || '取得できませんでした。'); });
        return () => ctrl.abort();
    }, [days, attempt]);
    return (
        <section className={styles.panel}>
            <div className={styles.bar}>
                <span>Search Console　／　GA4</span>
                <select aria-label="集計期間" value={days} onChange={e => { setData(null); setError(''); setDays(Number(e.target.value)); }}>
                    {[7, 28, 90].map(value => <option key={value} value={value}>直近{value}日と前期</option>)}
                </select>
            </div>
            {data ? <Report data={data} /> : error ? <p role="alert">{error} <button className={admin.secondaryButton}
                onClick={() => { setError(''); setAttempt(attempt + 1); }}>再読み込み</button></p> : <p role="status">検索データを集計しています…</p>}
        </section>
    );
}

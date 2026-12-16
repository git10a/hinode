import { sharePage } from '@/lib/shareMetadata';
import { Suspense } from 'react';
import Link from '@/components/SiteLink';
import RunList, { ScheduleList } from '../../components/RunList';
import { Arrow } from '../../components/Marks';
import { getRunSchedule } from '../../lib/strava';
import { upcomingRuns, runWeek } from '../../lib/runDates';

export const metadata = sharePage('/schedule', {
    title: '朝ランの開催日程｜東京・千葉｜HINODE',
    description: '代々木公園・駒沢公園・流山おおたかの森・皇居・目黒川の朝ラン日程。開始時刻、距離、集合場所を確認できます。',
}, { title: '次の朝ランを探す｜東京・千葉の開催日程｜HINODE' });
export const dynamic = 'force-dynamic';

export default async function Schedule() {
    const { events, now } = await getRunSchedule();
    const structured = runWeek(now, upcomingRuns(now, events, 1)).items.filter(run => run.id).map(run => ({
        '@context': 'https://schema.org', '@type': 'SportsEvent',
        name: 'HINODE ' + run.name,
        startDate: run.date + 'T' + run.time + ':00+09:00',
        location: { '@type': 'Place', name: run.meetingPlace, hasMap: run.mapHref },
        isAccessibleForFree: true,
        url: 'https://hinode-run.com' + run.detailHref + '?date=' + run.date,
    }));
    return (
        <div className="hn-page hn-wrap" id="monthly-calendar">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
            <h1 id="event-calendar">開催日程</h1>
            <p className="hn-lead">予約不要・参加無料。開始5分前に集合場所へお越しください。</p>
            <Suspense fallback={<RunList events={events} initialTime={now} full />}>
                <ScheduleList events={events} initialTime={now} />
            </Suspense>
            <div className="hn-options">
                <Link href="/cities/tokyo">東京の4会場を比べる <Arrow size={17} /></Link>
                <Link href="/locations/otakanomori">流山おおたかの森 <Arrow size={17} /></Link>
                <Link href="/first-run">初めての方へ <Arrow size={17} /></Link>
                <a href="https://luma.com/hinode" target="_blank" rel="noopener noreferrer">Lumaで見る <Arrow direction="out" size={17} /></a>
            </div>
        </div>
    );
}

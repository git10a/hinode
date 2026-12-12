import Image from 'next/image';
import Link from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { Arrow, Pin } from '../../../components/Marks';
import { getRegularRun } from '../../../lib/regularRuns';
import { getRunSchedule } from '../../../lib/strava';
import { upcomingRuns, localParts, stravaUrl } from '../../../lib/runDates';

export async function generateMetadata({ params }) {
    const run = getRegularRun((await params).slug);
    if (!run) return {};
    return {
        title: run.name + 'の集合場所｜HINODE',
        description: `${run.day}${run.timeRaw}、${run.meetingPlace}集合。${run.distance}を会話できるペースで走ります。`,
        alternates: { canonical: run.detailHref },
    };
}

export default async function LocationPage({ params, searchParams }) {
    const venue = getRegularRun((await params).slug);
    if (!venue) notFound();
    const date = (await searchParams).date;
    const { events, now } = await getRunSchedule();
    const runs = upcomingRuns(now, events).filter((run) => run.id === venue.id);
    const run = date ? runs.find((run) => run.date === date) : runs[0];
    return (
        <div className="hn-page hn-wrap">
            <Link className="hn-back" href="/schedule"><Arrow direction="left" size={17} /> 開催日程</Link>
            <div className="hn-split hn-location">
                <div>
                    <h1>{venue.place}</h1>
                    {run ? (
                        <>
                            <h2>{run.label}（{run.weekday}）{run.time} スタート</h2>
                            <p>{localParts(run.start - 300000).time} 集合　／　{run.distance}</p>
                        </>
                    ) : (
                        <p className="hn-lead">直近の予定にこの回はありません。<Link href="/schedule">開催日程を確認する</Link></p>
                    )}
                    <div className="hn-meeting">
                        <strong><Pin />{venue.meetingPlace}</strong>
                        <a className="hn-button" href={venue.mapHref} target="_blank" rel="noopener noreferrer">
                            Google マップで開く <Arrow direction="out" size={19} />
                        </a>
                    </div>
                    <p>{venue.note}<br />会話できるペースで、1kmあたり6〜7分台が目安です。</p>
                </div>
                <Image src={venue.image} alt={venue.place + '周辺の風景'} width={660} height={600} unoptimized />
            </div>
            <div className="hn-note">
                <h2>参加について</h2>
                <p>予約不要・参加無料。<br />
                    雨天時は、出発前に<a href={stravaUrl(run || venue)} target="_blank" rel="noopener noreferrer">Strava</a>か
                    <a href="https://www.instagram.com/hinode_run/" target="_blank" rel="noopener noreferrer">Instagram</a>で開催をご確認ください。</p>
            </div>
            <div className="hn-options">
                <Link href="/first-run">初めての方へ <Arrow size={17} /></Link>
                <a href={stravaUrl(run || venue)} target="_blank" rel="noopener noreferrer">Stravaで参加表明（任意）<Arrow size={17} direction="out" /></a>
            </div>
        </div>
    );
}

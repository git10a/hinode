import { sharePage } from '@/lib/shareMetadata';
import { VENUE_GUIDES, finishRange } from '@/lib/venueGuides';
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
    return sharePage(run.detailHref, {
        title: run.id === 'kokyo'
            ? '皇居ランの仲間を探す方へ｜水曜朝の集合場所と参加方法｜HINODE'
            : run.place + 'の朝ラン｜' + run.day + 'の集合場所・コース・参加方法｜HINODE',
        description: `${run.day}${run.timeRaw}スタート。5分前に${run.meetingPlace}集合。${run.distance}を会話できるペースで走ります。参加無料・予約不要。駅からの行き方と荷物の預け先も紹介します。`,
        alternates: { canonical: run.detailHref },
    }, {
        title: `${run.place}の朝ラン｜毎週${run.dayTimeLabel}｜HINODE`,
        description: `${run.meetingPlace}集合。会話できるペースで${run.distance}走ります。参加無料、予約不要。集合場所と次回の日程はこちら。`,
        alt: `${run.place}の朝の風景｜HINODE`,
    });
}

export default async function LocationPage({ params, searchParams }) {
    const venue = getRegularRun((await params).slug);
    if (!venue) notFound();
    const guide = VENUE_GUIDES[venue.id];
    const date = (await searchParams).date;
    const { events, now } = await getRunSchedule();
    const runs = upcomingRuns(now, events).filter((run) => run.id === venue.id);
    const run = date ? runs.find((run) => run.date === date) : runs[0];
    return (
        <div className="hn-page hn-wrap">
            <Link className="hn-back" href="/schedule"><Arrow direction="left" size={17} /> 開催日程</Link>
            <div className="hn-split hn-location">
                <div>
                    <h1>{venue.place}<span>の朝ラン</span></h1>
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
                        <a className="hn-button" data-hinode-event="meeting_map_open" href={venue.mapHref} target="_blank" rel="noopener noreferrer">
                            Google マップで開く <Arrow direction="out" size={19} />
                        </a>
                    </div>
                    {venue.id === 'yoyogi' ? (
                        <div className="hn-arrival">
                            <h2>原宿駅から時計塔まで</h2>
                            <ol>
                                <li>JR原宿駅の表参道改札を出て、西口へ。</li>
                                <li>神宮橋のそばにある明治神宮の鳥居を目印に、鳥居をくぐらず左の道を進みます。</li>
                                <li>代々木公園の原宿門前で、丸い植え込みの時計塔を探してください。園内に入る手前で集合します。</li>
                            </ol>
                        </div>
                    ) : <p>{guide.access}</p>}
                </div>
                {venue.id === 'yoyogi' ? (
                    <figure className="hn-clock" id="meeting-photo">
                        <Image src="/assets/yoyogi-clock.webp" alt="代々木公園の原宿門前。丸い植え込みの中央に立つ時計塔" width={800} height={1067} unoptimized />
                        <figcaption>
                            原宿門前の時計塔（2019年4月撮影）<br />
                            <a href="https://commons.wikimedia.org/wiki/File:Tokei_Tower_in_Yoyogi_Park,_April_2019.jpg">Theodore Xu</a>
                            {' · '}<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>（縮小・WebP変換）
                        </figcaption>
                    </figure>
                ) : <Image src={venue.image} alt={venue.place + '周辺の風景'} width={660} height={600} unoptimized />}
            </div>
            <section className="hn-note hn-guide">
                <h2>{venue.day}のコースと所要時間</h2>
                <p>{guide.route}</p>
                <p>1kmあたり6〜7分台が目安です。{run?.time || venue.timeRaw}に出発すると、走り終えるのは{finishRange(run?.time || venue.timeRaw, guide.minutes)}ごろ。休憩や信号待ちで前後します。</p>
                <h2>荷物と着替え</h2>
                <p>{guide.baggage}</p>
                <div className="hn-options">
                    {guide.links.map(([href, label]) => <Link key={href} href={href}>{label} <Arrow size={16} /></Link>)}
                </div>
            </section>
            <div className="hn-note hn-guide">
                {venue.id === 'kokyo' && (
                    <>
                        <h2>ひとりで皇居ランに初参加するには？</h2>
                        <p>水曜の朝、桔梗門前派出所のそばに集まっている人に「HINODEですか？」と声をかけてください。初めての方も、その日から一緒に走れます。走り終えたらその場で解散できるので、出勤前でも気軽にどうぞ。</p>
                        <p>皇居は一度出発すると、約5km先まで集合場所に戻りません。まずは短めに走ってみたい方は、<Link href="/cities/tokyo">東京の朝ラン4会場</Link>のうち、1周約2kmの日曜の代々木公園がおすすめです。</p>
                    </>
                )}
                <h2>参加について</h2>
                <p>予約不要・参加無料。<br />
                    雨天時は、出発前に<a href={stravaUrl(run || venue)} target="_blank" rel="noopener noreferrer">Strava</a>か
                    <a href="https://www.instagram.com/hinode_run/" target="_blank" rel="noopener noreferrer">Instagram</a>で開催をご確認ください。</p>
            </div>
            <div className="hn-options">
                <Link href="/first-run">初めての方へ <Arrow size={17} /></Link>
                <a data-hinode-event="strava_join_click" href={stravaUrl(run || venue)} target="_blank" rel="noopener noreferrer">Stravaで参加表明（任意）<Arrow size={17} direction="out" /></a>
            </div>
        </div>
    );
}

import { sharePage } from '@/lib/shareMetadata';
import { VENUE_GUIDES } from '@/lib/venueGuides';
import { COMMUNITY_STATS as stats } from '@/lib/stats';
import Image from 'next/image';
import Link from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { CITIES, getCity, getCityRuns } from '../../../lib/cities';
import { Arrow } from '../../../components/Marks';

export function generateStaticParams() {
    return CITIES.map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }) {
    const city = getCity((await params).city);
    if (!city) return {};
    const metadata = city.slug === 'tokyo' ? {
        title: '東京の朝ランコミュニティ｜無料で参加できる4つのグループラン｜HINODE',
        description: '東京で一緒に走る仲間を探している方へ。皇居・目黒川・代々木公園・駒沢公園の朝ランを曜日、距離、集合場所から選べます。予約不要で、ひとりでも参加できます。',
    } : {
        title: `HINODE ${city.label}｜${city.name}の朝ランコミュニティ${city.paused ? "（休止中）" : ""}`,
        description: city.description,
    };
    return sharePage(`/cities/${city.slug}`, metadata);
}

export default async function CityPage({ params }) {
    const city = getCity((await params).city);
    if (!city) notFound();
    const runs = getCityRuns(city.slug);
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <Link className="hn-back" href="/cities"><Arrow direction="left" size={17} />開催エリア</Link>
            <h1>{city.name}の朝ラン{city.slug === 'tokyo' && <span>コミュニティ</span>}</h1>
            {runs.length > 0 && (
                <p className="hn-lead">{city.description}参加は無料です。予約や入会の手続きはいりません。</p>
            )}
            {runs.length > 0 ? (
                <div className="hn-index">
                    {runs.map(run => (
                        <Link key={run.id} href={run.detailHref}>
                            <div>
                                <h2>{run.place}</h2>
                                <p>{run.day} {run.timeRaw}　{run.distance}<br />{run.meetingPlace}</p>
                                <p>{VENUE_GUIDES[run.id].choice}</p>
                            </div>
                            <Arrow />
                        </Link>
                    ))}
                </div>
            ) : (
                <>
                    <p className="hn-lead">{city.description}</p>
                    <Image src={city.image} width={360} height={480} unoptimized alt="京都の朝ラン" style={{ maxWidth:'100%', height:'auto' }} />
                    <div className="hn-options">
                        <a href="https://www.instagram.com/hinode_run/" target="_blank" rel="noopener noreferrer">Instagram <Arrow direction="out" /></a>
                        <a href="https://www.strava.com/clubs/hinode" target="_blank" rel="noopener noreferrer">Strava <Arrow direction="out" /></a>
                    </div>
                </>
            )}
            {city.slug === 'tokyo' && (
                <section className="hn-note">
                    <h2>ひとりで参加するなら</h2>
                    <p>最初は日曜の代々木公園がおすすめです。1周は約2km。1kmを6〜7分台で走るので、15分ほどで一度スタート地点に戻ってきます。</p>
                    <p>HINODE全体で、平日は{stats.weekdayAverage}、日曜は{stats.sundayAverage}。年代は{stats.ageRange}で、初参加の方とひとりで来る方を合わせると{stats.firstOrSoloRatio}です。いずれも運営による目安で、会場や日によって変わります。</p>
                </section>
            )}
            {!city.paused && (
                <div className="hn-options">
                    <Link href="/schedule">開催日程を見る <Arrow size={18} /></Link>
                    <Link href="/first-run">初参加の流れ <Arrow size={18} /></Link>
                </div>
            )}
        </div>
    );
}

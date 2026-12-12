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
    return city ? { title: `HINODE ${city.label}｜${city.name}の朝ランコミュニティ${city.paused ? "（休止中）" : ""}`, description: city.description } : {};
}

export default async function CityPage({ params }) {
    const city = getCity((await params).city);
    if (!city) notFound();
    const runs = getCityRuns(city.slug);
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <Link className="hn-back" href="/cities"><Arrow direction="left" size={17} />開催エリア</Link>
            <h1>{city.name}の朝ラン</h1>
            {runs.length > 0 ? (
                <div className="hn-index">
                    {runs.map(run => (
                        <Link key={run.id} href={run.detailHref}>
                            <div>
                                <h2>{run.place}</h2>
                                <p>{run.day} {run.timeRaw}　{run.distance}<br />{run.meetingPlace}</p>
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
            <Link href="/schedule" className="hn-button">開催日程を見る <Arrow size={18} /></Link>
        </div>
    );
}

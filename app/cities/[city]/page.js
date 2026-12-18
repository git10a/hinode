import { sharePage } from '@/lib/shareMetadata';
import { VENUE_GUIDES, finishRange } from '@/lib/venueGuides';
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
        title: '東京のランニングコミュニティ｜初心者もひとりで参加できる朝ラン4会場｜HINODE',
        description: '東京で朝に走る仲間を探している方へ。皇居・目黒川・代々木公園・駒沢公園の朝ランを曜日、距離、終了時刻で比較。1周約2kmから。参加無料、予約不要です。',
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
                <p className="hn-lead">{city.slug === 'tokyo' ? 'HINODEは、行ける日に集まって一緒に走るランニングコミュニティです。1kmあたり6〜7分台が目安。初めての方も、まずは1回だけ気軽にどうぞ。' : city.description}参加は無料で、予約や入会の手続きはいりません。</p>
            )}
            {runs.length > 0 ? (
                <div className="hn-index">
                    {runs.map(run => (
                        <Link key={run.id} href={run.detailHref}>
                            <div>
                                <h2>{run.place}</h2>
                                <p>{run.day} {run.timeLabel}　{run.distance}<br />{run.meetingPlace}</p>
                                <p>{VENUE_GUIDES[run.id].choice}</p>
                                {city.slug === 'tokyo' && <p>走り終える目安　{finishRange(run.timeRaw, VENUE_GUIDES[run.id].minutes)}ごろ（休憩を除く）</p>}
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
                <section className="hn-note hn-guide">
                    <h2>ひとりで初参加するなら、どの会場？</h2>
                    <p>最初は日曜の代々木公園がおすすめです。1周は約2km。1kmを6〜7分台で走るので、15分ほどで一度スタート地点に戻ってきます。</p>
                    <p><Link href="/locations/yoyogi#meeting-photo">原宿門前の時計塔の写真</Link>を確認して、スタートの5分前に集合。「今日が初めてです」と声をかけてもらえたら、そこから一緒に走りましょう。</p>
                    <h2>日曜に走るなら、代々木と駒沢のどちら？</h2>
                    <p>原宿駅から歩いて、時計塔を起点に走るなら<Link href="/blog/xadpbz9u6">代々木公園の約2kmコース</Link>へ。途中で距離を確かめながら走りたい方には、距離表示のある<Link href="/locations/komazawa">駒沢公園のジョギングコース</Link>が向いています。</p>
                    <h2>何人くらいで走る？</h2>
                    <p>HINODE全体で、平日は{stats.weekdayAverage}、日曜は{stats.sundayAverage}。年代は{stats.ageRange}で、初参加の方とひとりで来る方を合わせると{stats.firstOrSoloRatio}です。いずれも運営による目安で、会場や日によって変わります。</p>
                    <h2>出勤前に走るなら</h2>
                    <p><Link href="/locations/kokyo">水曜の皇居ラン</Link>は桔梗門から約5km。1kmを7分で走ると1周約35分です。<Link href="/locations/meguro">木曜の目黒川</Link>は中目黒駅のすぐそばから往復約4kmで、同じペースなら約28分。走り終えてすぐ電車に乗りたい日は目黒川が便利です。</p>
                    <p><Link href="/blog/4z58kl-91">皇居周辺で朝に荷物を預ける場所</Link>と<Link href="/blog/nn17elz-9f">中目黒駅のロッカーと川沿いの道順</Link>も紹介しています。</p>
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

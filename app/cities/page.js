import { sharePage } from '@/lib/shareMetadata';
import Link from '@/components/SiteLink';
import { Arrow } from '../../components/Marks';
import { CITIES } from '../../lib/cities';

export const metadata = sharePage('/cities', {
    title: '開催エリア｜HINODE',
    description: '東京・千葉の朝ランの開催場所と参加方法。京都は現在休止中です。',
});

export default function CitiesPage() {
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>開催エリア</h1>
            <div className="hn-index">
                {CITIES.map(city => (
                    <Link key={city.slug} href={'/cities/' + city.slug}>
                        <div><h2>{city.name}</h2><p>{city.description}</p></div>
                        <Arrow />
                    </Link>
                ))}
            </div>
            <div className="hn-options"><Link href="/start">自分の街で始める <Arrow size={17} /></Link></div>
        </div>
    );
}

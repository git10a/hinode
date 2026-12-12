import Link from '@/components/SiteLink';
import { Arrow } from '../../components/Marks';

const SITE_URL = 'https://hinode-run.com';
export const metadata = {
    title: '地域・企業との取り組み｜HINODE',
    description: 'HINODEの拠点導入、地域ラン企画、ランニングイベント、Web制作についてご相談いただけます。',
    alternates: {
        canonical: `${SITE_URL}/for-organizers`,
    },
    openGraph: {
        title: '地域・企業との取り組み｜HINODE',
        description: 'HINODEの拠点導入、地域ラン企画、ランニングイベント、Web制作についてご相談いただけます。',
        url: `${SITE_URL}/for-organizers`,
        siteName: 'HINODE',
        locale: 'ja_JP',
        type: 'website',
        images: ['/assets/ogp-home.jpg'],
    },
    twitter: {
        card: 'summary_large_image',
        title: '地域・企業との取り組み｜HINODE',
        description: 'HINODEの拠点導入、地域ラン企画、ランニングイベント、Web制作についてご相談いただけます。',
        images: ['/assets/ogp-home.jpg'],
    },
};

const SUPPORT_ITEMS = [
    {
        number: '01',
        title: 'HINODE拠点導入',
        description: '地域や施設に、参加無料・予約不要・競争しない朝ランの拠点をつくります。ルート、集合場所、ホスト体制、告知方法を一緒に整えます。',
    },
    {
        number: '02',
        title: '地域ラン企画',
        description: '地域の景色、店舗、文化、交通を生かし、実際に走って確かめられる無理のないランニング企画を組み立てます。',
    },
    {
        number: '03',
        title: 'ランニングイベント',
        description: '単発の企画ランから継続開催まで、参加者に必要な案内、安全面、当日の流れを整理して実施します。',
    },
    {
        number: '04',
        title: 'Web制作',
        description: '大会やイベントの魅力と必要情報を整理し、スマートフォンで確認しやすい告知ページや公式サイトを制作します。',
    },
];

export default function ForOrganizersPage() {
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>大会・自治体・企業の方へ</h1>
            <p className="hn-lead">ご相談の内容を選ぶと、該当するお問い合わせフォームが開きます。</p>
            <div className="hn-index">
                {SUPPORT_ITEMS.map(({ title, description }) => (
                    <Link key={title} href={{ pathname: '/contact', query: {
                        type: 'work', category: title === 'Web制作' ? '大会・ランニングイベントのWeb制作' : title,
                    } }}>
                        <div><h2>{title}</h2><p>{description}</p></div><Arrow />
                    </Link>
                ))}
            </div>
            <div className="hn-note">
                <h2>協業にあたって</h2>
                <p>通常の朝ランでは、参加者への営業や商品の販売は行いません。協業企画での撮影には、対象となる方の同意が必要です。</p>
            </div>
            <div className="hn-options">
                <Link href="/press">プレスキット <Arrow size={17} /></Link>
                <Link href="/contact?type=work">その他のご相談 <Arrow size={17} /></Link>
            </div>
        </div>
    );
}

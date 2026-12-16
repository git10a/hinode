import { sharePage } from '@/lib/shareMetadata';
import Link from '@/components/SiteLink';
import { Arrow } from '../../components/Marks';
import { Questions } from '../../components/Questions';

export const metadata = sharePage('/faq', {
    title: 'よくある質問｜HINODE',
    description: '参加費、予約、雨天時のお知らせ、走るペース、荷物など、HINODEの朝ランに関する質問にお答えします。',
});

export default function FAQ() {
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>よくある質問</h1>
            <Questions />
            <div className="hn-options">
                <Link href="/schedule">開催日程を見る <Arrow size={17} /></Link>
                <Link href="/contact">お問い合わせ <Arrow size={17} /></Link>
            </div>
        </div>
    );
}

import { sharePage } from '@/lib/shareMetadata';
import Image from 'next/image';
import Link from '@/components/SiteLink';
import { Arrow } from '../../components/Marks';

export const metadata = sharePage('/about', {
    title: 'HINODEとは｜東京・千葉の朝ランコミュニティ',
    description: '2025年11月に始まった朝ランコミュニティ、HINODE。朝の時間を一緒に走る仲間が集まっています。',
});

export default function About() {
    return (
        <div className="hn-page hn-wrap">
            <div className="hn-split hn-about">
                <div>
                    <h1>HINODEとは</h1>
                    <p>朝、起きて走ろうと思っても、ひとりだとつい二度寝してしまう。そんな日に、いつもの場所に誰かがいたら。</p>
                    <p>HINODEは、2025年11月に始まった朝ランコミュニティです。<Link href="/cities/tokyo">東京の4か所</Link>と<Link href="/cities/chiba">千葉の流山おおたかの森</Link>で、毎週集まって走ります。</p>
                    <p>速さを競うことも、毎週通う約束もありません。話したい朝も、黙々と走りたい朝も、気軽に来てください。</p>
                    <Link href="/schedule" className="hn-button">開催日程を見る <Arrow size={19} /></Link>
                </div>
                <Image src="/assets/Yoyogi.jpg" alt="早朝の代々木公園の並木道" width={1672} height={941} unoptimized />
            </div>
            <div className="hn-options">
                <Link href="/manifesto">大切にしていること <Arrow size={17} /></Link>
                <Link href="/start">自分の街で始める <Arrow size={17} /></Link>
                <Link href="/rules">参加ルール <Arrow size={17} /></Link>
            </div>
        </div>
    );
}

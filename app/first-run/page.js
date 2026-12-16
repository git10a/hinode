import { sharePage } from '@/lib/shareMetadata';
import Link from '@/components/SiteLink';
import { Arrow } from '../../components/Marks';
import { Questions } from '../../components/Questions';

export const metadata = sharePage('/first-run', {
    title: 'ランニングサークルにひとりで初参加する方へ｜朝ランの流れ・持ち物｜HINODE',
    description: 'HINODEは予約不要・参加無料。初めての朝ランの準備から、当日の合流方法、走るペースや荷物について。',
}, { title: '初めての朝ラン｜持ち物と当日の流れ｜HINODE' });

export default function FirstRun() {
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>初めての方へ</h1>
            <p className="hn-lead">ひとりで来ても、顔見知りがいなくても大丈夫。予約も参加費もいりません。</p>
            <div className="hn-steps">
                <section>
                    <h2>行きやすい場所を選ぶ</h2>
                    <p><Link href="/cities/tokyo">東京の4会場</Link>と<Link href="/locations/otakanomori">千葉の流山おおたかの森</Link>から選べます。迷ったら、短い距離から走れる日曜の<Link href="/locations/yoyogi">代々木公園</Link>がおすすめです。</p>
                </section>
                <section>
                    <h2>持ち物は身軽に</h2>
                    <p>走りやすい服と靴で、飲み物と帰りの交通費を持ってお越しください。着替えや仕事用のバッグは先にロッカーへ。<Link href="/blog/66n7fgwfkoz">原宿駅周辺</Link>や<Link href="/blog/komazawa-lockers">駒沢公園周辺</Link>の預け先もまとめています。</p>
                </section>
                <section>
                    <h2>スタートの5分前に集合</h2>
                    <p>代々木公園なら、<Link href="/locations/yoyogi#meeting-photo">写真の時計塔</Link>の下が目印です。輪に入りづらいときは「HINODEですか？ 今日が初めてです」と声をかけてください。</p>
                </section>
                <section>
                    <h2>会話できる速さで走る</h2>
                    <p>1kmあたり6〜7分台が目安です。途中で歩いたり、早めに切り上げたりしても大丈夫。走ったあとは自由解散です。時間のある人でカフェに寄ることもあります。また走りたくなったら、次も予約なしでどうぞ。</p>
                </section>
                <Link className="hn-button" href="/schedule">開催日程を見る <Arrow size={19} /></Link>
            </div>
            <div className="hn-note">
                <h2>よくある質問</h2>
                <Questions brief />
            </div>
            <div className="hn-options">
                <Link href="/faq">質問をすべて見る <Arrow size={17} /></Link>
                <Link href="/rules">参加ルール <Arrow size={17} /></Link>
            </div>
        </div>
    );
}

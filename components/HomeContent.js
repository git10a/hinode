import RunningServices from './RunningServices';
import Image from 'next/image';
import Link from './SiteLink';
import { Arrow, Sunrise } from './Marks';
import RunList from './RunList';
import styles from './HomeContent.module.css';

export default function HomeContent({ events, now }) {
    return (
        <>
            <section className={styles.hero}>
                <div className={styles.landscape}>
                    <Image src="/assets/komazawa.jpg" alt="朝焼けに染まる駒沢公園" fill unoptimized fetchPriority="high" loading="eager" />
                </div>
                <div className={`hn-wrap ${styles.copy}`}>
                    <h1>日の出とともに、<br />走る。</h1>
                    <p>東京・千葉の朝ランコミュニティ。<br />参加無料、予約不要。ひとりでも気軽に。</p>
                    <a href="#runs" className={styles.action}>開催日程を見る <Arrow direction="down" size={20} /></a>
                </div>
            </section>
            <section className={`hn-wrap ${styles.schedule}`} id="runs">
                <div className={styles.heading}>
                    <h2><Sunrise />次の朝ラン</h2>
                    <Link href="/schedule">すべての日程 <Arrow size={19} /></Link>
                </div>
                <RunList events={events} initialTime={now} />
            </section>
            <section className={styles.guide}>
                <div className="hn-wrap">
                    <div>
                        <h2>初めての方へ</h2>
                        <p><Link href="/locations/yoyogi">日曜の代々木公園</Link>は1周約2km。<br /><Link href="/locations/kokyo">水曜の皇居ラン</Link>は1周約5kmです。<br />走れる服装で、スタートの5分前に集合場所へ。</p>
                    </div>
                    <div>
                        <Link href="/cities/tokyo">東京の朝ラン4会場を比べる <Arrow size={19} /></Link>
                        <Link href="/first-run">初参加の流れを見る <Arrow size={19} /></Link>
                    </div>
                </div>
            </section>
            <RunningServices />
        </>
    );
}

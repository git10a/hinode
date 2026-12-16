'use client';

import Link from '@/components/SiteLink';
import { Arrow } from './Marks';
import useClock from './useClock';
import styles from '@/app/blog/[slug]/post.module.css';

export default function RunInvitation({ dates, initialTime, venue }) {
    const now = useClock(initialTime);
    const run = dates.find(item => item.start > now);
    const place = venue || run;
    return (
        <section className={styles.nextRun} aria-label="次の朝ラン">
            <h2>{place ? place.place + 'で一緒に走る' : '次の朝ラン'}</h2>
            {run && <p>{run.label}（{run.weekday}）{run.time} スタート　{run.distance}<br />{run.meetingPlace}</p>}
            <div className="hn-options">
                <Link href={place?.detailHref || '/schedule'}>
                    {place ? place.place + 'の集合場所を見る' : '開催日程を見る'} <Arrow size={17} />
                </Link>
                <Link href="/first-run">初めての方へ <Arrow size={17} /></Link>
            </div>
        </section>
    );
}

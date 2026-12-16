import Image from 'next/image';
import { Arrow } from './Marks';
import styles from './RunningServices.module.css';

const games = [
    { id: 'runsniper', name: 'ランスナイパー', url: 'https://www.runsniper.com/', text: '逆走やながらスマホを見つけよう' },
    { id: 'runsurvivor', name: 'ランサバイバー', url: 'https://runsurvivor.com/', text: '人をよけて何km走れる？' },
];

const services = [
    { id: 'dokorun', name: 'どこラン', url: 'https://dokorun.com/', text: '全国のランニングコースを探す' },
    ...games,
];

export default function RunningServices({ course }) {
    if (course && !course.gameStage) return null;
    const stage = course?.gameStage ?? '';
    return (
        <section className={`hn-wrap ${styles.services} ${course ? styles.course : ''}`}>
            <h2>{course ? 'このコースが舞台のゲーム' : 'ランナー向けサービス'}</h2>
            <div className={styles.links}>
                {(course ? games : services).map(({ id, name, url, text }) => (
                    <a key={id} href={url + stage} target="_blank" rel="noopener noreferrer">
                        <Image src={`/run-games/${id}.png`} alt="" width={52} height={52} unoptimized />
                        <span>
                            <strong>{name}</strong>
                            <span className={styles.description}>{text}</span>
                        </span>
                        <Arrow direction="out" size={18} />
                    </a>
                ))}
            </div>
        </section>
    );
}

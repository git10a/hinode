'use client';

import Link from '@/components/SiteLink';
import Image from 'next/image';
import RUNNING_COURSES from '@/lib/runningCourses';
import { INSTAGRAM_URL, STRAVA_APP_LINK } from '@/lib/site';
import useFadeInOnScroll from '@/lib/useFadeInOnScroll';
import styles from '@/app/hinode-spot/hinode-spot.module.css';

export default function RunningCourseContent() {
    useFadeInOnScroll({
        selector: `.${styles.fadeIn}`,
        visibleClass: styles.visible
    });

    return (
        <>
            <section className={styles.courseHero}>
                <div className="container">
                    <h1 className={`${styles.title} ${styles.fadeIn}`}>Running Course</h1>
                    <p className={`${styles.introText} ${styles.fadeIn}`}>
                        HINODEで実際に走っているコースを紹介します。<br />
                        集合地点だけ決めて、あとは自由に。
                    </p>
                </div>
            </section>

            <section className={`${styles.section} ${styles.sectionAlt}`}>
                <div className={styles.contentContainer}>
                    <div className={styles.fadeIn}>
                        <h2 className={styles.sectionTitle}>定期開催コース</h2>
                        <p className={styles.text}>
                            グループランで走っているコースです。集合地点に来れば、誰でも参加できます。
                        </p>
                    </div>

                    <div className={`${styles.courseGrid} ${styles.fadeIn}`}>
                        {RUNNING_COURSES.map(course => (
                            <div key={course.title} className={styles.courseCard}>
                                <div className={styles.courseImageWrapper}>
                                    <Image
                                        src={course.image}
                                        alt={`${course.title}のコースマップ`}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        className={styles.courseImage}
                                    />
                                    <span className={styles.courseBadge}>{course.badge}</span>
                                </div>
                                <div className={styles.courseContent}>
                                    <h3 className={styles.courseTitle}>{course.title}</h3>
                                    <p className={styles.courseDistance}>{course.distance}</p>
                                    <p className={styles.courseDescription}>{course.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className={styles.highlightSection}>
                <div className={styles.contentContainer}>
                    <div className={`${styles.highlightCard} ${styles.fadeIn}`}>
                        <div className={styles.highlightIcon}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                            </svg>
                        </div>
                        <div className={styles.highlightContent}>
                            <h3>日の出で走る理由</h3>
                            <p>
                                日の出の時間に走ることで、体内時計がリセットされ、一日を通して集中力が高まります。
                                また、朝日のオレンジ色の光は目に優しく、心身をリフレッシュさせる効果があると言われています。
                                早起きという小さな約束を守り続けることが、自分への信頼につながっていきます。
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={`${styles.section} ${styles.ctaSection}`}>
                <div className={styles.contentContainer}>
                    <div className={styles.fadeIn}>
                        <p className={styles.ctaText}>
                            各コースの距離・設備・日の出ポイントは
                            <Link href="/courses" className={styles.link}>東京の朝ランコースガイド</Link>で詳しく解説しています。
                        </p>
                        <p className={styles.ctaText}>
                            一緒に日の出で走りませんか？<br />
                            スケジュールは<Link href="/schedule" className={styles.link}>こちら</Link>、
                            詳しい情報は<a href={STRAVA_APP_LINK} className={styles.link} target="_blank" rel="noopener noreferrer">Strava</a>や
                            <a href={INSTAGRAM_URL} className={styles.link} target="_blank" rel="noopener noreferrer">Instagram</a>をご覧ください。
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}

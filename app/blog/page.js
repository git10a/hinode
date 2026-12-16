import { sharePage } from '@/lib/shareMetadata';
import Link from '@/components/SiteLink';
import Image from 'next/image';
import { formatPostDate, getPostDisplayDate, sortBlogPosts } from '@/lib/blogPosts';
import { BLOG_TOPICS, getBlogTopic, getPostsForTopic } from '@/lib/blogTopics';
import { getPopularBlogPostIds } from '@/lib/googleAnalytics';
import { getAllBlogPosts } from '@/lib/blogSource';
import PostGrid from './PostGrid';
import styles from './blog.module.css';

export const dynamic = 'force-dynamic';

export const metadata = sharePage('/blog', {
    alternates: { canonical: '/blog' },
    title: '東京・千葉の朝ランとランニングガイド | HINODE BLOG',
    description: '皇居・代々木公園・目黒川のコース、初心者の不安、ロッカーやシャワーなど、東京・千葉の朝ランに役立つ実体験ベースの記事をまとめています。',
});

const BLOG_RESULTS_ID = 'blog-results';

const POPULAR_POST_FALLBACK_IDS = [
    'r95ekgzgrrv',
    'i421thvit3u',
    '66n7fgwfkoz',
    'na6531kvbdg',
];

function normalizeText(value = '') {
    return value.toLowerCase().trim();
}

function getPostSearchText(post) {
    return normalizeText(`${post.title || ''} ${post.description || ''}`);
}

function getFeaturedPost(posts, popularPostIds = []) {
    const postsById = new Map(posts.map((post) => [post.id, post]));
    const featuredIds = [...popularPostIds, ...POPULAR_POST_FALLBACK_IDS];

    for (const id of featuredIds) {
        if (postsById.has(id)) {
            return postsById.get(id);
        }
    }

    return posts[0] || null;
}

export default async function BlogPage({ searchParams }) {
    const [rawPosts, popularPostIds, query] = await Promise.all([
        getAllBlogPosts(),
        getPopularBlogPostIds(),
        searchParams,
    ]);
    const posts = sortBlogPosts(rawPosts);
    const featured = getFeaturedPost(posts, popularPostIds);
    const rawSearchQuery = typeof query?.q === 'string' ? query.q.trim() : '';
    const searchQuery = normalizeText(rawSearchQuery);
    const activeTopic = getBlogTopic(query?.topic);
    const pool = activeTopic ? getPostsForTopic(posts, activeTopic.slug) : posts;
    const filteredPosts = pool.filter((post) => !searchQuery || getPostSearchText(post).includes(searchQuery));

    return (
        <div className={styles.page}>
            <section className={styles.hero}>
                <div className={styles.heroInner}>
                    <div className={styles.heroText}>
                        <p className={styles.eyebrow}>JOURNAL</p>
                        <h1 className={styles.pageTitle}>朝の読みもの。</h1>
                        <p className={styles.subtitle}>朝のランニングの良さを、日々伝えるHINODEのブログ</p>
                    </div>

                    {featured && (
                        <Link href={`/blog/${featured.id}`} className={styles.featured}>
                            {featured.thumbnail && (
                                <div className={styles.featuredThumb}>
                                    <Image
                                        src={featured.thumbnail.url}
                                        alt={featured.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 60vw"
                                        className={styles.featuredImage}
                                    />
                                </div>
                            )}
                            <div className={styles.featuredBody}>
                                <span className={styles.featuredLabel}>おすすめ記事</span>
                                <h2 className={styles.featuredTitle}>{featured.title}</h2>
                                {featured.description && (
                                    <p className={styles.featuredDesc}>{featured.description}</p>
                                )}
                                <time className={styles.featuredDate} dateTime={getPostDisplayDate(featured)}>
                                    {formatPostDate(getPostDisplayDate(featured))}
                                </time>
                            </div>
                        </Link>
                    )}
                </div>
            </section>

            <section className={styles.browseSection} aria-labelledby="blog-browse-title">
                <div className={styles.browseInner}>
                    <div className={styles.browseHeader}>
                        <h2 id="blog-browse-title" className={styles.browseTitle}>読みたい記事を探す</h2>
                    </div>
                    <form action={`/blog#${BLOG_RESULTS_ID}`} method="get" className={styles.searchForm}>
                        <label htmlFor="blog-search" className={styles.searchLabel}>
                            キーワード
                        </label>
                        {activeTopic && <input type="hidden" name="topic" value={activeTopic.slug} />}
                        <input
                            id="blog-search"
                            name="q"
                            type="search"
                            defaultValue={rawSearchQuery}
                            placeholder="キーワードで探す"
                            className={styles.searchInput}
                        />
                        <button type="submit" className={styles.searchButton}>
                            <svg viewBox="0 0 24 24" className={styles.searchIcon} aria-hidden="true">
                                <circle cx="11" cy="11" r="6" />
                                <path d="M16 16l4 4" />
                            </svg>
                            検索
                        </button>
                    </form>
                    <div className={styles.categoryList} aria-label="記事カテゴリ">
                        <Link
                            aria-current={!activeTopic ? "page" : undefined}
                            href="/blog#blog-results"
                            className={`${styles.categoryChip} ${!activeTopic ? styles.categoryChipActive : ''}`}
                        >
                            すべて
                        </Link>
                        {BLOG_TOPICS.map((topic) => (
                            <Link
                                key={topic.slug}
                                href={`/blog?topic=${topic.slug}#blog-results`}
                                aria-current={activeTopic === topic ? 'page' : undefined}
                                className={`${styles.categoryChip} ${activeTopic === topic ? styles.categoryChipActive : ''}`}
                            >
                                {topic.label}
                            </Link>
                        ))}
                    </div>
                    {rawSearchQuery && (
                        <div className={styles.activeFilter}>
                            <span>「{rawSearchQuery}」</span>
                            <Link href={`/blog#${BLOG_RESULTS_ID}`} className={styles.clearFilter}>条件をクリア</Link>
                        </div>
                    )}
                </div>
            </section>

            <section id={BLOG_RESULTS_ID} className={styles.listSection}>
                {posts.length === 0 ? (
                    <p className={styles.empty}>記事がまだありません。</p>
                ) : filteredPosts.length === 0 ? (
                    <p className={styles.empty}>条件に合う記事が見つかりませんでした。</p>
                ) : (
                    <PostGrid posts={filteredPosts} />
                )}
            </section>
        </div>
    );
}

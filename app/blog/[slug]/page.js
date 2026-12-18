import { articleShareImage, sharePage } from '@/lib/shareMetadata';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import NextRun from '@/components/NextRun';
import RelatedPosts from '@/components/RelatedPosts';
import TableOfContents from '@/components/TableOfContents';
import { formatPostDate, getPostDisplayDate, sortBlogPosts, buildBlogContent, splitArticleLead } from '@/lib/blogPosts';
import { getRelatedBlogPosts } from '@/lib/blogTopics';
import { getBlogPostById, getAllBlogPosts } from '@/lib/blogSource';
import { DEFAULT_OG_IMAGE, ORGANIZATION_ID, absoluteUrl } from '@/lib/site';
import { createBreadcrumbJsonLd } from '@/lib/structuredData';
import styles from './post.module.css';

// 次回の開始を過ぎた記事をエッジキャッシュから返さない。Strava の取得は別途キャッシュする。
export const dynamic = 'force-dynamic';

// CMS の画像は /media/... のサイト内パスなので、構造化データでは絶対URLにする
const toAbsoluteUrl = (url) => (url.startsWith('/') ? absoluteUrl(url) : url);

function getPostDescription(post) {
    return post.description || `${post.title}の記事です。`;
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const post = await getBlogPostById(slug);

    if (!post) {
        return { robots: { index: false, follow: false } };
    }
    if (!post.publishedAt) {
        return { title: post.title, robots: { index: false, follow: false } };
    }

    const path = `/blog/${slug}`;
    return sharePage(path, {
        title: `${post.seoTitle || post.title} | HINODE BLOG`,
        description: getPostDescription(post),
        alternates: { canonical: absoluteUrl(path) },
    }, {
        type: 'article',
        title: post.ogTitle || post.title,
        description: post.ogDescription,
        image: articleShareImage(post),
    });
}

export default async function BlogPost({ params }) {
    const { slug } = await params;
    const [post, allPosts] = await Promise.all([
        getBlogPostById(slug),
        getAllBlogPosts(),
    ]);

    if (!post || !post.publishedAt) {
        notFound();
    }

    const relatedPosts = getRelatedBlogPosts(sortBlogPosts(allPosts), post);
    const { html, toc } = buildBlogContent(post.content);
    const { lead, body: contentHtml } = splitArticleLead(html);
    const createdDate = post.publishedAt || post.createdAt || '';
    const editedDate = getPostDisplayDate(post) || createdDate;

    const articlePath = `/blog/${post.id}`;
    const articleUrl = absoluteUrl(articlePath);
    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            '@id': `${articleUrl}#article`,
            url: articleUrl,
            mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
            headline: post.title,
            description: getPostDescription(post),
            image: post.thumbnail ? [toAbsoluteUrl(post.thumbnail.url)] : [absoluteUrl(DEFAULT_OG_IMAGE)],
            datePublished: post.publishedAt,
            dateModified: getPostDisplayDate(post),
            author: { '@id': ORGANIZATION_ID },
            publisher: { '@id': ORGANIZATION_ID },
        },
        createBreadcrumbJsonLd([
            { name: 'BLOG', path: '/blog' },
            { name: post.title, path: articlePath },
        ]),
    ];

    return (
        <div className={styles.page}>
            <JsonLd data={jsonLd} />

            <div className={styles.layout}>
                <article className={styles.article}>
                    {post.thumbnail && (
                        <div className={styles.thumbnailWrapper}>
                            <Image
                                src={post.thumbnail.url}
                                alt={post.title}
                                width={post.thumbnail.width}
                                height={post.thumbnail.height}
                                sizes="(max-width: 840px) 100vw, 720px"
                                priority
                                className={styles.thumbnail}
                            />
                        </div>
                    )}

                    <div className={styles.articleHeader}>
                        <dl className={styles.dateMeta}>
                            <div className={styles.dateItem}>
                                <dt className={styles.dateLabel}>作成日</dt>
                                <dd className={styles.dateValue}>
                                    <time dateTime={createdDate}>{formatPostDate(createdDate)}</time>
                                </dd>
                            </div>
                            <div className={styles.dateItem}>
                                <dt className={styles.dateLabel}>最終編集日</dt>
                                <dd className={styles.dateValue}>
                                    <time dateTime={editedDate}>{formatPostDate(editedDate)}</time>
                                </dd>
                            </div>
                        </dl>
                        <h1 className={styles.title}>{post.title}</h1>
                    </div>

                    {lead && <div className={styles.content} dangerouslySetInnerHTML={{ __html: lead }} />}
                    <TableOfContents items={toc} />

                    {contentHtml ? (
                        <div
                            className={styles.content}
                            dangerouslySetInnerHTML={{ __html: contentHtml }}
                        />
                    ) : !lead && (
                        <div className={styles.content}>
                            <p>本文がありません。</p>
                        </div>
                    )}

                    {post.id !== 'rriebez90i0' && <NextRun post={post} />}
                </article>
            </div>
            <RelatedPosts posts={relatedPosts} />
        </div>
    );
}

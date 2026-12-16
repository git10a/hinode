import Image from 'next/image';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import NextRun from '@/components/NextRun';
import RelatedPosts from '@/components/RelatedPosts';
import TableOfContents from '@/components/TableOfContents';
import { formatPostDate, getPostDisplayDate, sortBlogPosts, buildBlogContent } from '@/lib/blogPosts';
import { getRelatedBlogPosts } from '@/lib/blogTopics';
import { getBlogPostById, getAllBlogPosts } from '@/lib/blogSource';
import { DEFAULT_OG_IMAGE, ORGANIZATION_ID, SITE_NAME, absoluteUrl } from '@/lib/site';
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

    const url = absoluteUrl(`/blog/${slug}`);
    const description = getPostDescription(post);
    // CMS の記事は、検索結果用のタイトルとSNS用のタイトル・説明・画像を個別に指定できる。
    // 指定が無ければ記事のタイトル・説明・サムネイルを使う（microCMS の記事は常にこちら）
    const socialTitle = post.ogTitle || post.title;
    const socialDescription = post.ogDescription || description;
    const socialImage = post.ogImage || post.thumbnail;
    const ogpImages = socialImage
        ? [{
            url: socialImage.url,
            width: socialImage.width,
            height: socialImage.height,
        }]
        : [DEFAULT_OG_IMAGE];

    return {
        title: `${post.seoTitle || post.title} | HINODE BLOG`,
        description,
        alternates: {
            canonical: url,
        },
        openGraph: {
            title: socialTitle,
            description: socialDescription,
            url,
            siteName: SITE_NAME,
            type: 'article',
            images: ogpImages,
        },
        twitter: {
            card: 'summary_large_image',
            title: socialTitle,
            description: socialDescription,
            images: socialImage ? [socialImage.url] : [DEFAULT_OG_IMAGE],
        },
    };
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
    const { html: contentHtml, toc } = buildBlogContent(post.content);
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

                    <TableOfContents items={toc} />

                    {post.content ? (
                        <div
                            className={styles.content}
                            dangerouslySetInnerHTML={{ __html: contentHtml }}
                        />
                    ) : (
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

import { absoluteUrl, DEFAULT_OG_IMAGE, SHARE_DIR, SITE_NAME } from './site.js';

// scripts/render-share-cards.mjs で書き出したファイルはページと同じ階層に置く。
function card(path) {
    return {
        url: path === '/' ? DEFAULT_OG_IMAGE : SHARE_DIR + path + '.jpg',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
    };
}

// 通常のページタイトルや robots は維持し、OG と X は同じ画像・文言にそろえる。
export function sharePage(path, metadata, social = {}) {
    const title = social.title || metadata.title;
    const description = social.description || metadata.description;
    const image = social.image || card(path);
    const images = [{
        ...image,
        url: image.url.startsWith('/') ? absoluteUrl(image.url) : image.url,
        alt: image.alt || social.alt || title,
    }];

    return {
        ...metadata,
        openGraph: {
            title, description, images,
            url: absoluteUrl(path),
            siteName: SITE_NAME,
            locale: 'ja_JP',
            type: social.type || 'website',
        },
        twitter: { card: 'summary_large_image', title, description, images },
    };
}

// 会場とサムネイルを兼用している記事だけに専用の横長カードを用意。
// 編集者が別の画像に差し替えたら、そちらを優先する。
const articlePhotos = {
    'komazawa-lockers': '/assets/komazawa.jpg',
    'otakanomori-run': '/assets/event-run-otakanomori.jpg',
    'winter-morning-run': '/assets/Kokyo.jpg',
};

export function articleShareImage(post) {
    if (post.ogImage?.url) return post.ogImage;
    if (!post.thumbnail?.url) return card('/blog');
    if (post.thumbnail.url === articlePhotos[post.id]) return card('/blog/' + post.id);
    return post.thumbnail;
}

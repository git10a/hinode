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

// 指定があるときだけSNS専用画像を優先。通常は管理画面で生成したJPEGを共用する。
export function articleShareImage(post) {
    if (post.ogImage?.url) return post.ogImage;
    return post.thumbnail?.url ? post.thumbnail : card('/blog');
}

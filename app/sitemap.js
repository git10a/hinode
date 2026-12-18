import { CITIES } from '@/lib/cities';
import COURSE_GUIDES from '@/lib/courseGuides';
import { getAllBlogPosts } from '@/lib/blogSource';
import { REGULAR_RUNS } from '@/lib/regularRuns';
import { SITE_URL } from '@/lib/site';

// ブログ更新はwebhook（/api/revalidate）でも再生成されるが、
// 念のため定期再検証もかけておく
export const revalidate = 3600;

const STATIC_PATHS = [
    { path: '/', lastModified: '2026-12-18' },
    { path: '/about', lastModified: '2026-12-16' },
    { path: '/blog', lastModified: '2026-12-18' },
    { path: '/courses' },
    { path: '/faq' },
    { path: '/for-organizers', lastModified: '2026-12-12' },
    { path: '/first-run', lastModified: '2026-12-16' },
    { path: '/press', lastModified: '2026-12-12' },
    { path: '/privacy' },
    { path: '/rules' },
    { path: '/schedule', lastModified: '2026-12-16' },
    { path: '/contact', lastModified: '2026-12-12' },
    { path: '/cities', lastModified: '2026-12-12' },
    { path: '/start', lastModified: '2026-12-12' },
];

function entry(path, lastModified) {
    return {
        url: `${SITE_URL}${path === '/' ? '' : path}`,
        ...(lastModified ? { lastModified } : {}),
    };
}

export default async function sitemap() {
    const posts = await getAllBlogPosts();

    return [
        ...STATIC_PATHS.map(({ path, lastModified }) => entry(path, lastModified)),
        ...CITIES.map((city) => entry(`/cities/${city.slug}`, city.slug === 'tokyo' ? '2026-12-18' : '2026-12-16')),
        ...REGULAR_RUNS.map((run) => entry(`/locations/${run.id}`, run.id === 'kokyo' ? '2026-12-18' : '2026-12-16')),
        ...COURSE_GUIDES.map((course) => entry(`/courses/${course.slug}`, course.hinode ? '2026-12-18' : undefined)),
        ...posts
            .filter((post) => post.id && post.publishedAt)
            .map((post) => entry(`/blog/${post.id}`, post.publicUpdatedAt || post.updatedAt || post.publishedAt)),
    ];
}

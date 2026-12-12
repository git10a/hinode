import ContactForm from './ContactForm';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata = {
    title: 'お問い合わせ｜HINODE',
    description: 'HINODEへのコースの提案、参加に関する質問、お仕事・取材などのお問い合わせフォームです。',
    alternates: {
        canonical: `${SITE_URL}/contact`,
    },
    openGraph: {
        title: 'お問い合わせ｜HINODE',
        description: '走ってほしいコースの提案、参加に関する質問、お仕事・取材のご相談はこちらから。',
        url: `${SITE_URL}/contact`,
        siteName: SITE_NAME,
        locale: 'ja_JP',
        type: 'website',
        images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'お問い合わせ｜HINODE',
        description: '走ってほしいコースの提案、参加に関する質問、お仕事・取材のご相談はこちらから。',
        images: [DEFAULT_OG_IMAGE],
    },
};

export default async function ContactPage({ searchParams }) {
    const { type, category } = (await searchParams) ?? {};
    const initialInquiryType = type === 'work' ? 'work' : 'community';
    const initialCategory = typeof category === 'string' ? category : '';

    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>お問い合わせ</h1>
            <p className="hn-lead">参加についての質問、コースの提案、取材やお仕事のご相談を受け付けています。</p>
            <ContactForm initialInquiryType={initialInquiryType} initialCategory={initialCategory} />
        </div>
    );
}

import { sharePage } from '@/lib/shareMetadata';
import ContactForm from './ContactForm';
import { SITE_URL } from '@/lib/site';

export const metadata = sharePage('/contact', {
    title: 'お問い合わせ｜HINODE',
    description: 'HINODEへのコースの提案、参加に関する質問、お仕事・取材などのお問い合わせフォームです。',
    alternates: {
        canonical: `${SITE_URL}/contact`,
    },
});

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

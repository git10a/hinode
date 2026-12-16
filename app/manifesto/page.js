import { sharePage } from '@/lib/shareMetadata';
import ManifestoContent from '@/components/ManifestoContent';

export const metadata = sharePage('/manifesto', {
    title: 'マニフェスト｜HINODE',
    description: '人との競争ではなく、自分との約束を守り続けるためのコミュニティ。HINODEの思想・ポジショニングを定義した公式マニフェスト。',
    robots: {
        index: false,
        follow: true,
    },
}, { type: 'article' });

export default function ManifestoPage() {
    return <ManifestoContent />;
}

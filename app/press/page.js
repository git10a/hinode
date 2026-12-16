import { sharePage } from '@/lib/shareMetadata';
import PressContent from '@/components/PressContent';
import { getRunCount } from '@/lib/runCount';
import { getClubMemberCount } from '@/lib/strava';

export const revalidate = 900;

export const metadata = sharePage('/press', {
    title: 'プレスキット｜HINODE',
    description: 'HINODEプレスキット。基本情報・規模感・写真素材・お問い合わせ窓口をまとめたメディア向け資料。',
}, { type: 'article' });

export default async function PressPage() {
    const [memberCount, runCount] = await Promise.all([
        getClubMemberCount(),
        getRunCount(),
    ]);
    return <PressContent memberCount={memberCount} runCount={runCount} />;
}

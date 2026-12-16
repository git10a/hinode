import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import styles from '@/components/admin/admin.module.css';
import { ADMIN_METADATA, openAdminPage } from '@/lib/cms/adminPage';
import GrowthReport from './GrowthReport';

export const dynamic = 'force-dynamic';
export const metadata = { title: '検索と参加の分析 | HINODE CMS', ...ADMIN_METADATA };

export default async function SeoPage() {
    const { db } = await openAdminPage();
    return (
        <AdminShell title="検索と参加の分析" hasDatabase={!!db}
            actions={<Link href="/admin" className={styles.secondaryButton}>記事の管理へ</Link>}>
            <GrowthReport />
        </AdminShell>
    );
}

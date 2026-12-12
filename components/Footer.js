import Link from './SiteLink';
import { Brand, Socials } from './Marks';

const groups = [
    [['/schedule','開催日程'], ['/first-run','初めての方へ'], ['/faq','よくある質問'], ['/rules','参加ルール']],
    [['/about','HINODEとは'], ['/cities','開催エリア'], ['/courses','コースガイド'], ['/blog','ブログ']],
    [['/start','自分の街で始める'], ['/for-organizers','法人・自治体の方へ'], ['/press','プレスキット'], ['/contact','お問い合わせ']],
];

export default function Footer() {
    return (
        <footer className="hn-footer">
            <div className="hn-wrap">
                <div className="hn-footTop">
                    <div><Brand light /><Socials /></div>
                    <nav aria-label="フッター">
                        {groups.map((group) => (
                            <div key={group[0][0]}>
                                {group.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
                            </div>
                        ))}
                    </nav>
                </div>
                <div className="hn-fine">
                    <span>© {new Date().getFullYear()} HINODE</span>
                    <Link href="/privacy">プライバシーポリシー</Link>
                </div>
            </div>
        </footer>
    );
}

import Image from 'next/image';
import Link from './SiteLink';
import { SOCIAL_LINKS } from '@/lib/site';

export function Brand({ light = false, onClick }) {
    return (
        <Link className="hn-brand" href="/" aria-label="HINODE ホーム" onClick={onClick}>
            <Image src={light ? '/assets/logo-white.png' : '/assets/logo-black.png'}
                width={42} height={28} alt="" unoptimized />
            HINODE
        </Link>
    );
}

export function Arrow({ direction = 'right', size = 22 }) {
    const rotation = { down: 90, up: -90, left: 180, right: 0, out: -45 };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.7"
                transform={`rotate(${rotation[direction]} 12 12)`} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function Sunrise() {
    return (
        <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
            <path d="M3 24h32M10 29h18M19 3v4m-12 1 3 3M31 8l-3 3M2 17l3 1m31-1-3 1"
                stroke="#ed7728" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M9 22a10 10 0 0 1 20 0Z" fill="#ff962e" />
        </svg>
    );
}

export function Pin() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="2.8" />
        </svg>
    );
}

export function Socials() {
    return (
        <div className="hn-socials">
            {SOCIAL_LINKS.map(({ href, key, label }) => (
                <a key={key} aria-label={label} title={label} href={href} target="_blank" rel="noopener noreferrer">
                    {key === 'instagram' ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <rect x="2" y="2" width="20" height="20" rx="6" />
                            <circle cx="12" cy="12" r="4.7" />
                            <circle cx="18" cy="6.3" r="1.3" fill="currentColor" stroke="none" />
                        </svg>
                    ) : <span className="hn-strava" />}
                </a>
            ))}
        </div>
    );
}

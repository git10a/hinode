'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from './SiteLink';
import { Brand, Socials } from './Marks';

const links = [
    ['/schedule', '開催日程'],
    ['/first-run', '初めての方へ'],
    ['/about', 'HINODEとは'],
];

function Navigation({ path }) {
    const [open, setOpen] = useState(false);
    const toggle = useRef(null);
    const close = () => setOpen(false);
    const light = path === '/';
    return (
        <header className={`hn-header${light ? ' hn-light' : ''}`}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    close();
                    toggle.current.focus();
                }
            }}>
            <div className="hn-bar">
                <Brand light={light} onClick={close} />
                <button type="button" className="hn-toggle" ref={toggle}
                    aria-expanded={open} aria-controls="hn-nav" aria-label={open ? 'メニューを閉じる' : 'メニューを開く'}
                    onClick={() => setOpen(!open)}><span /><span /></button>
                <nav id="hn-nav" aria-label="メイン" data-open={open}>
                    {links.map(([href, title]) => (
                        <Link key={href} href={href} onClick={close}
                            aria-current={path === href ? 'page' : undefined}>{title}</Link>
                    ))}
                    <Socials />
                </nav>
            </div>
        </header>
    );
}

export default function Header() {
    const path = usePathname();
    return <Navigation key={path} path={path} />;
}

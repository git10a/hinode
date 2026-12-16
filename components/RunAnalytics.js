'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { REGULAR_RUNS } from '@/lib/regularRuns';

const venues = new Map(REGULAR_RUNS.map(run => [run.detailHref, run.id]));

function track(name, venue) {
    // Wait in the same queue as the GA loader. Never forward arbitrary hrefs, form data or query strings.
    window.dataLayer ||= [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('event', name, { venue, transport_type: 'beacon' });
}

export default function RunAnalytics() {
    const path = usePathname();
    useEffect(() => {
        const venue = venues.get(path);
        if (venue) track('meeting_view', venue);
        function onClick(event) {
            const link = event.target.closest?.('a[href]');
            if (!link) return;
            const targetVenue = link.origin === window.location.origin && venues.get(link.pathname);
            if (targetVenue) track('meeting_link_click', targetVenue);
            if (venue && ['meeting_map_open', 'strava_join_click'].includes(link.dataset.hinodeEvent)) {
                track(link.dataset.hinodeEvent, venue);
            }
        }
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, [path]);
    return null;
}

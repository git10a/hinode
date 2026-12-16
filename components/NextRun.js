import RunInvitation from './RunInvitation';
import { getBlogRunContext } from '@/lib/blogRunContext';
import { upcomingRuns } from '@/lib/runDates';
import { getRunSchedule } from '@/lib/strava';

export default async function NextRun({ post }) {
    const venue = getBlogRunContext(post);
    const { events, now } = await getRunSchedule();
    const dates = upcomingRuns(now, events)
        .filter(item => item.id && (!venue || venue.id === item.id))
        .map(({ start, label, weekday, time, distance, meetingPlace, place, detailHref }) => (
            { start, label, weekday, time, distance, meetingPlace, place, detailHref }
        ));
    const fallback = venue ? { place: venue.place, detailHref: venue.detailHref } : null;
    return <RunInvitation dates={dates} initialTime={now} venue={fallback} />;
}

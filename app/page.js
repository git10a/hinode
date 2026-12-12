import HomeContent from '../components/HomeContent';
import { getRunSchedule } from '../lib/strava';

export const revalidate = 300;

export default async function Home() {
    const { events, now } = await getRunSchedule();
    return <HomeContent events={events} now={now} />;
}

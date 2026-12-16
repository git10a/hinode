import { sharePage } from '@/lib/shareMetadata';
import StartForm from './StartForm';

export const metadata = sharePage('/start', {
    title: '自分の街でHINODEを始める｜HINODE',
    description: 'HINODEに参加したい、または自分の街でホストしたい方の募集ページです。',
});

export default function StartPage() {
    return (
        <div className="hn-page hn-wrap hn-narrow">
            <h1>自分の街で始める</h1>
            <p className="hn-lead">近くにHINODEがあったら参加したい方も、開催してみたい方も、走りたい街と希望の曜日を教えてください。</p>
            <StartForm />
        </div>
    );
}

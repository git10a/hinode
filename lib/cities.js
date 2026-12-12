import { REGULAR_RUNS } from './regularRuns';

export const CITIES = [
    {
        slug: 'tokyo',
        name: '東京',
        label: 'TOKYO',
        status: '毎週開催',
        description: '水曜は皇居、木曜は目黒川、日曜は代々木公園と駒沢公園で走ります。',
        image: '/assets/komazawa.jpg',
    },
    {
        slug: 'chiba',
        name: '千葉',
        label: 'CHIBA',
        status: '毎週開催',
        description: '日曜の朝に流山おおたかの森駅の周辺を走ります。',
        image: '/assets/event-run-otakanomori.jpg',
    },
    {
        slug: 'kyoto',
        name: '京都',
        label: 'KYOTO',
        status: '休止中',
        paused: true,
        description: 'HINODE KYOTOは現在、開催を休止しています。',
        image: '/assets/hinodekyoto1.jpg',
    },
];

export function getCity(slug) {
    return CITIES.find((city) => city.slug === slug);
}

export function getCityRuns(slug) {
    return REGULAR_RUNS.filter((run) => run.citySlug === slug);
}

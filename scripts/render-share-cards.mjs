// 公開時は生成済みのJPEGを配信する。再作成はmacOSのヒラギノ角ゴ・Chrome・Playwrightを使用。
// NODE_PATH=<playwrightがあるnode_modules> node scripts/render-share-cards.mjs
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { REGULAR_RUNS } from '../lib/regularRuns.js';
import { SHARE_DIR } from '../lib/site.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const assets = resolve('public/assets');
const base = pathToFileURL(assets + '/').href;
const font = pathToFileURL(resolve('node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2')).href;

// 画像には時刻や開催数を焼き込まない。写真ごとに地平線や主役の位置を調整する。
const cards = {
    home: ['日の出とともに、走る。', 'komazawa.jpg', 58, 'dawn'],
    schedule: ['次は、どこで走る？', 'PXL_20260108_221045036.jpg', 32, 'dawn'],
    'first-run': ['初めての朝ラン', 'Yoyogi.jpg', 58],
    blog: ['朝ランの読みもの', 'hinodecoffee.jpg', 58],
    about: ['HINODEとは', 'about-hero-yokohama-sunrise.jpg', 48, 'dawn'],
    faq: ['よくある質問', 'hinodecoffee.jpg', 50],
    rules: ['参加ルール', 'Yoyogi.jpg', 60],
    'for-organizers': ['地域・企業との取り組み', 'Takeshiba.jpg', 44],
    press: ['プレスキット', 'about-hero-real.png', 50, 'dawn'],
    start: ['自分の街で、朝ランを。', 'Toyosu.jpg', 66],
    contact: ['お問い合わせ', 'hinodecoffee.jpg', 74],
    privacy: ['プライバシーポリシー'],
    manifesto: ['マニフェスト', 'what-we-do.png', 44],
    'hinode-spot': ['日の出スポット', 'about-hero-real.png', 50, 'dawn'],
    cities: ['朝ランの開催エリア', 'Takeshiba.jpg', 55],
    'cities/tokyo': ['東京の朝ラン', 'tokyotower.jpg', 60],
    'cities/chiba': ['千葉の朝ラン', 'event-run-otakanomori.jpg', 55],
    'cities/kyoto': ['京都｜休止中', 'hinodekyoto1.jpg', 17],
    courses: ['東京の朝ランコース', 'Kokyo.jpg', 68],
    'courses/kokyo': ['皇居一周', 'Kokyo.jpg', 68, 'guide'],
    'courses/megurogawa': ['目黒川', 'Meguro.jpg', 66, 'guide'],
    'courses/yoyogi-park': ['代々木公園', 'Yoyogi.jpg', 50, 'guide'],
    'courses/komazawa-park': ['駒沢公園', 'komazawa.jpg', 78, 'guide'],
    'courses/toyosu-gururi': ['豊洲ぐるり公園', 'Toyosu.jpg', 77, 'guide'],
    'courses/shiba-park': ['芝公園・東京タワー', 'tokyotower.jpg', 63, 'guide'],
    'courses/jingu-gaien': ['神宮外苑'],
    'courses/sumidagawa-terrace': ['隅田川テラス'],
    'courses/tamagawa-futakotamagawa': ['多摩川・二子玉川'],
    'courses/arakawa': ['荒川・赤羽'],
    'blog/winter-morning-run': ['冬の朝、何時から明るい？', 'Kokyo.jpg', 57],
    'blog/komazawa-lockers': ['駒沢公園のロッカーとシャワー', 'komazawa.jpg', 76],
    'blog/otakanomori-run': ['流山おおたかの森を走る', 'event-run-otakanomori.jpg', 45],
};
const position = { kokyo: 62, meguro: 60, yoyogi: 50, komazawa: 73, otakanomori: 46 };
for (const run of REGULAR_RUNS) {
    cards[run.detailHref.slice(1)] = [run.place, run.image.slice('/assets/'.length), position[run.id]];
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.route(/^https?:/, route => route.abort());
    await page.goto(base);
    await page.setContent(`<!doctype html><html lang="ja"><meta charset="utf-8"><style>
        @font-face { font-family: Outfit; src: url("${font}") format("woff2"); font-weight: 100 900; }
        * { margin:0; }
        body { min-height:100vh; color:white; background:#202a2b; text-align:center; }
        .scene, .veil { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
        .veil { background:linear-gradient(180deg,#0c192a38,#0b182888 49%,#09162766 66%,#111d2a0a); }
        main { position:absolute; width:100%; top:49%; transform:translateY(-50%); text-shadow:0 2px 16px #06152238; }
        header { font:680 39px/1 Outfit; letter-spacing:.12em; display:flex; align-items:center; justify-content:center; gap:18px; }
        header img { width:59px; }
        h1 { margin:35px auto 0; white-space:nowrap; width:max-content; font:700 96px/1.32 "Hiragino Sans","Hiragino Kaku Gothic ProN",sans-serif; letter-spacing:.065em; }
        small { display:none; margin-top:21px; font:600 28px/1.25 "Hiragino Sans",sans-serif; letter-spacing:.18em; }
        .guide small { display:block; }
        .dawn .veil { background:linear-gradient(180deg,#0b152344,#0d172e72 39%,#09132400 73%); }
        .dawn main { top:39%; }
        .sky .veil { background:linear-gradient(180deg,#0a142f22,#0b152dab 43%,#0d1b347a 65%,#111d2a0a); }
        .art { background:linear-gradient(176deg,#183043,#4e6679 49%,#e99f7d 93%); }
        .art .scene { display:none; }
        .art .veil { background:radial-gradient(circle at 50% 113%,#ffda84 0 205px,transparent 206px); }
        .art main { top:42%; }
    </style><img class="scene"><div class="veil"></div>
    <main><header><img src="logo-white.png">HINODE</header><h1></h1><small>朝ランコースガイド</small></main></html>`);
    await page.evaluate(async () => {
        await document.querySelector('header img').decode();
        await document.fonts.load('680 39px Outfit');
    });
    for (const [id, [copy, photo, y, theme = '']] of Object.entries(cards)) {
        if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
        const path = resolve('public' + SHARE_DIR, id + '.jpg');
        await page.evaluate(async ({ copy, photo, y, theme, guide, id }) => {
            const scene = document.querySelector('.scene');
            if (photo) {
                scene.src = photo;
                scene.style.objectPosition = '50% ' + y + '%';
                await scene.decode();
            }
            document.body.className = [theme, ['cities/kyoto','locations/otakanomori','cities/chiba','blog/otakanomori-run'].includes(id) ? 'sky' : '', photo ? '' : 'art', guide ? 'guide' : ''].join(' ');
            const h = document.querySelector('h1');
            h.textContent = copy;
            h.style.textIndent = /[。？]$/.test(copy) ? '.5em' : '0';
            const size = id.startsWith('locations/') ? 110 : 90;
            h.style.fontSize = size + 'px';
            if (h.offsetWidth > 1000) h.style.fontSize = Math.floor(size * 1000 / h.offsetWidth) + 'px';
            await document.fonts.ready;
            if (h.offsetWidth > 1010) throw Error(id);
        }, { copy, photo, y, theme, guide: id.startsWith('courses/'), id });
        await mkdir(dirname(path), { recursive: true });
        await page.screenshot({ path, type: 'jpeg', quality: 90 });
    }
} finally {
    await browser.close();
}

import { isValidMediaKey } from './media.js';

export const BACKGROUNDS = [
    ['ロッカーと荷物', 'blog-locker.jpg', 50, /ロッカー|荷物|手荷物/],
    ['走る足元', 'blog-stride.jpg', 50, /フォーム|着地|ストライド|ピッチ/],
    ['シューズ選び', 'blog-shoes.jpg', 50, /シューズ|靴選び|スニーカー/],
    ['駒沢公園', 'komazawa.jpg', 65, /駒沢/],
    ['皇居', 'Kokyo.jpg', 61, /皇居|桔梗門/],
    ['代々木公園', 'Yoyogi.jpg', 50, /代々木|原宿/],
    ['目黒川', 'Meguro.jpg', 62, /目黒川|中目黒/],
    ['流山おおたかの森', 'event-run-otakanomori.jpg', 50, /流山|おおたかの森/],
    ['京都', 'hinodekyoto1.jpg', 65, /京都|KYOTO/i],
    ['豊洲', 'Toyosu.jpg', 70, /豊洲/],
    ['竹芝', 'Takeshiba.jpg', 51, /竹芝/],
    ['東京タワー', 'tokyotower.jpg', 60, /東京タワー|芝公園/],
    ['横浜', 'Yokohama.jpg', 65, /横浜/],
    ['朝のコーヒー', 'hinodecoffee.jpg', 55, /コーヒー|カフェ/],
    ['御茶ノ水', 'Ochanomizu.jpg', 72, /御茶ノ水/],
    ['川沿いの朝日', 'what-we-do.png', 65],
    ['朝焼けの街', 'about-hero-real.png', 50],
    ['水辺の日の出', 'PXL_20260108_221045036.jpg', 36],
].map(([label, file, position, pattern]) => ({ label, photo: '/assets/' + file, position, pattern }));

export function validPhoto(url) {
    return typeof url === 'string' && (
        BACKGROUNDS.some(item => item.photo === url)
        || (url.startsWith('/media/') && isValidMediaKey(url.slice(7)))
    );
}

export function shortTitle(title) {
    const text = title.trim().replace(/\s+/g, ' ').replace(/^【[^】]+】(?=.)/, '');
    const first = text.split(/[｜|]|(?<=[？！。])/u)[0].trim();
    const copy = Array.from(first.length >= 5 ? first : text);
    return copy.length > 26 ? copy.slice(0, 25).join('') + '…' : copy.join('');
}

function choosePhoto(title, recentPhotos) {
    // 新しい記事の順。テーマ・地名が合う候補のうち、未使用か最後の使用が古い写真を優先する。
    const age = item => {
        const index = recentPhotos.indexOf(item.photo);
        return index < 0 ? Infinity : index;
    };
    const oldest = items => items.reduce((best, item) => age(item) > age(best) ? item : best);
    const matches = BACKGROUNDS.filter(item => item.pattern?.test(title));
    const general = BACKGROUNDS.filter(item => !item.pattern);
    if (!matches.length) return oldest(general).photo;
    const preferred = oldest(matches);
    // 直近の一覧で同じ写真が並ぶ場合は、場所を限定しない朝の風景も候補にする。
    return age(preferred) < 5 ? oldest([preferred, ...general]).photo : preferred.photo;
}

// 保存済みの自動選択も保持し、本文だけの編集やサーバーでの保存で写真が変わらないようにする。
export function coverSettings(title, input = {}, recentPhotos = []) {
    const selected = validPhoto(input.photo);
    const auto = input.auto === true || !selected;
    const photo = selected ? input.photo
        : title === input.savedTitle && validPhoto(input.savedPhoto) ? input.savedPhoto
        : choosePhoto(title, recentPhotos);
    const offset = input.position ?? (photo === input.savedPhoto ? input.savedPosition : undefined);
    const position = Number.isInteger(offset)
        ? Math.max(0, Math.min(100, offset))
        : BACKGROUNDS.find(item => item.photo === photo)?.position ?? 50;
    const caption = typeof input.caption === 'string' ? input.caption.trim().slice(0, 28) : '';
    return { version: 1, auto, photo, position, caption, text: caption || shortTitle(title) };
}

export function initialCover(article) {
    const image = article?.thumbnail;
    if (image?.cover) {
        const { photo, position, caption, auto } = image.cover;
        if (auto) return { savedTitle: article.title, savedPhoto: photo, savedPosition: position, caption };
        return { photo, position, caption };
    }
    if (validPhoto(image?.url)) return { photo: image.url };
    return {};
}

export function sameCover(a, b) {
    return !!a && !!b && ['version', 'photo', 'position', 'text'].every(key => a[key] === b[key]);
}

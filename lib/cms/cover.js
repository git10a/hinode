import { isValidMediaKey } from './media.js';

export const BACKGROUNDS = [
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

// 写真の元URLと文字をJPEGとは別に残し、次回は元写真から描画する。
export function coverSettings(title, input = {}) {
    const fallback = BACKGROUNDS.find(item => item.pattern?.test(title)) || BACKGROUNDS.at(-1);
    const auto = input.auto === true || !validPhoto(input.photo);
    const photo = auto ? fallback.photo : input.photo;
    const position = Number.isInteger(input.position)
        ? Math.max(0, Math.min(100, input.position))
        : BACKGROUNDS.find(item => item.photo === photo)?.position ?? 50;
    const caption = typeof input.caption === 'string' ? input.caption.trim().slice(0, 28) : '';
    return { version: 1, auto, photo, position, caption, text: caption || shortTitle(title) };
}

export function initialCover(article) {
    const image = article?.thumbnail;
    if (image?.cover) {
        const { photo, position, caption, auto } = image.cover;
        return { photo: auto ? '' : photo, position, caption };
    }
    if (validPhoto(image?.url)) return { photo: image.url };
    return {};
}

export function sameCover(a, b) {
    return !!a && !!b && ['version', 'photo', 'position', 'text'].every(key => a[key] === b[key]);
}

// 記事ごとの描画は管理画面の保存時だけ。読者とSNSには同じJPEGを配信する。
const WIDTH = 1200;
const HEIGHT = 630;
const FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';

async function loadImage(url) {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
}

function splitText(ctx, text) {
    const chars = Array.from(text);
    if (ctx.measureText(text).width <= 1380) return [text];
    let best = [text];
    let score = Infinity;
    for (let i = 1; i < chars.length; i++) {
        const left = chars.slice(0, i).join('').trim();
        const right = chars.slice(i).join('').trim();
        if (!left || !right) continue;
        const insideWord = (/[a-z0-9]$/i.test(chars[i - 1]) && /^[a-z0-9]/i.test(chars[i]))
            || (/[ァ-ヺー]/.test(chars[i - 1]) && /[ァ-ヺー]/.test(chars[i]));
        const cost = Math.abs(ctx.measureText(left).width - ctx.measureText(right).width)
            + (/^[、。，？！？」』）ーっゃゅょ]/.test(right) || /[「『（]$/.test(left) ? 1800 : 0)
            + (insideWord ? 620 : 0)
            + (/^[のをでにはと]/.test(right) ? 230 : 0)
            - (/^[「『]/.test(right) ? 310 : 0)
            - (/[、。？！はでをにのと]$/.test(left) ? 130 : 0);
        if (cost < score) {
            best = [left, right];
            score = cost;
        }
    }
    return best;
}

export async function renderCover({ photo, position, text }) {
    const [background, logo] = await Promise.all([
        loadImage(photo), loadImage('/assets/logo-white.png'),
        document.fonts.load('680 39px "Outfit Variable"'),
        document.fonts.load('700 90px ' + FONT, text),
    ]);
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('画像を生成できませんでした。');
    const scale = Math.max(WIDTH / background.width, HEIGHT / background.height);
    const w = background.width * scale;
    const h = background.height * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(background, (WIDTH - w) / 2, (HEIGHT - h) * position / 100, w, h);
    const veil = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    veil.addColorStop(0, '#0c192a30');
    veil.addColorStop(0.36, '#0b182895');
    veil.addColorStop(0.58, '#0b182890');
    veil.addColorStop(1, '#111d2a18');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 2;
    ctx.shadowColor = '#06152266';
    ctx.font = '700 90px ' + FONT;
    ctx.letterSpacing = '5px';
    const lines = splitText(ctx, text);
    const max = Math.max(...lines.map(line => ctx.measureText(line).width));
    const size = Math.min(lines.length === 1 ? 90 : 80, Math.floor(978 * 90 / max));
    const logoY = lines.length === 1 ? 232 : 183;
    ctx.font = '680 39px "Outfit Variable",sans-serif';
    ctx.letterSpacing = '4.68px';
    const wordWidth = ctx.measureText('HINODE').width;
    ctx.drawImage(logo, 600 - (wordWidth + 77) / 2, logoY - 19.5, 59, 39);
    ctx.fillText('HINODE', 640, logoY + 1);
    ctx.font = '700 ' + size + 'px ' + FONT;
    ctx.letterSpacing = (size * 0.06) + 'px';
    lines.forEach((line, i) => {
        const x = /[。、「」]$/.test(line) ? 600 + size * 0.2 : 600;
        ctx.fillText(line, x, logoY + 108 + i * size * 1.32, 1000);
    });
    return new Promise((resolve, reject) => canvas.toBlob(blob => {
        if (blob?.type === 'image/jpeg') resolve(blob);
        else reject(Error('JPEGに変換できませんでした。'));
    }, 'image/jpeg', 0.91));
}

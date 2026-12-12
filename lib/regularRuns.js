import { DAY_LABELS_JP, getNextWeeklyOccurrence } from './jstDate.js';

// 定例ランの情報源。曜日・開始時刻・集合場所はここだけに書く。
//
// 開始時刻は季節で切り替わる（夏季はサマータイム）。切り替えるときは SCHEDULE_SEASON を
// 変えるだけで、トップ・日程・拠点ページ・コースガイド・FAQなどの本文・構造化データ・
// ブログ記事の時刻補正（lib/blogContentUpdates.js）まで連動する。
// 連動しないのは静的ファイル（press-kit.md / public/hinode-press-kit.md / public/llms.txt）
// だけ。`npm test` を実行すると、直し忘れを検出できる。
export const SCHEDULE_SEASON = 'standard'; // 'standard'（通常期） | 'summer'（サマータイム）

// 開始からこの時間が過ぎるまでは、当日の回を「次回」として表示する
export const RUN_DURATION_MINUTES = 60;

const SHARED_DETAILS = {
    citySlug: 'tokyo',
    // 拠点のある地域。文章では「東京の皇居・…と、千葉の流山おおたかの森」のように使う
    regionName: '東京',
    regionLabel: 'TOKYO',
    pace: '会話できるペース（1km 6〜7分台が目安）',
    host: 'HINODE運営メンバー',
    photography: '参加者の撮影なし',
    firstJoin: '開始5分前に集合場所へ。',
};

const RUN_DEFINITIONS = [
    {
        id: 'kokyo',
        name: '皇居ラン',
        place: '皇居',
        dayOfWeek: 3,
        startTimes: { standard: '06:30', summer: '06:00' },
        meetingPlace: '桔梗門前派出所',
        meetingShort: '桔梗門前派出所',
        distance: '約5km',
        image: '/assets/Kokyo.jpg',
        titlePattern: /皇居/,
        map: '皇居 桔梗門前派出所',
        note: '桔梗門からスタートして、皇居の周りを1周します。',
        eventId: '3462699113045925272',
    },
    {
        id: 'meguro',
        name: '目黒川ラン',
        place: '目黒川',
        dayOfWeek: 4,
        startTimes: { standard: '06:30', summer: '06:00' },
        meetingPlace: 'スターバックス 中目黒 蔦屋書店前',
        meetingShort: 'スターバックス 中目黒 蔦屋書店前',
        distance: '約4km',
        image: '/assets/Meguro.jpg',
        titlePattern: /目黒/,
        map: 'スターバックス コーヒー 中目黒 蔦屋書店',
        note: '中目黒駅のそばから出発し、目黒川沿いをゆっくり往復します。',
        eventId: '3463451576310230442',
    },
    {
        id: 'yoyogi',
        name: '代々木公園ラン',
        place: '代々木公園',
        dayOfWeek: 0,
        startTimes: { standard: '07:30', summer: '07:15' },
        meetingPlace: '代々木公園 原宿門前の時計塔',
        meetingShort: '原宿門前の時計塔',
        distance: '約2〜4km',
        image: '/assets/Yoyogi.jpg',
        titlePattern: /代々木/,
        recommendationLabel: '初参加におすすめ',
        isFirstChoice: true,
        map: '代々木公園 原宿門 時計塔',
        note: '公園を1〜2周。短い距離から試せるので、初めての方にもおすすめです。',
        eventId: '3471386321352210328',
    },
    {
        id: 'komazawa',
        name: '駒沢公園ラン',
        place: '駒沢公園',
        dayOfWeek: 0,
        startTimes: { standard: '07:30', summer: '07:15' },
        meetingPlace: '駒沢オリンピック公園 チリリン広場の自販機前',
        meetingShort: 'チリリン広場の自販機前',
        distance: '約4km',
        distanceNote: 'きつければ1周や半周で止めても大丈夫です',
        image: '/assets/komazawa.jpg',
        titlePattern: /駒沢/,
        // 初回の開催日（JST）。この日より前の回は「次回」として出さない
        startsOn: '2026-11-22',
        // Lumaにはイベントを立てていない。立てたらこの行を消す
        onLuma: false,
        map: '駒沢オリンピック公園 チリリン広場',
        note: 'ジョギングコースを2周します。半周や1周で切り上げても大丈夫です。',
        eventId: '3560175865190916486',
    },
    {
        id: 'otakanomori',
        name: 'おおたかの森ラン',
        place: '流山おおたかの森',
        regionName: '千葉',
        regionLabel: 'CHIBA',
        dayOfWeek: 0,
        startTimes: { standard: '07:30', summer: '07:15' },
        meetingPlace: '流山おおたかの森駅 改札口のミスタードーナツ前',
        meetingShort: '駅改札口のミスタードーナツ前',
        distance: '約3〜5km',
        distanceNote: '駅の周辺を走ります',
        image: '/assets/event-run-otakanomori.jpg',
        titlePattern: /おおたかの森/,
        // Lumaにはイベントを立てていない。立てたらこの行を消す
        onLuma: false,
        map: 'ミスタードーナツ 流山おおたかの森駅',
        note: '駅前で合流し、流山おおたかの森駅の周辺を走ります。',
        eventId: '3559758755173435348',
        citySlug: 'chiba',
    },
];

// 日程ページで直近の開催予定が並ぶ位置
const SCHEDULE_HREF = '/schedule#event-calendar';

function formatStartsOn(startsOn, dayOfWeek) {
    const [year, month, day] = startsOn.split('-').map(Number);
    return `${year}年${month}月${day}日（${DAY_LABELS_JP[dayOfWeek]}）`;
}

export const REGULAR_RUNS = RUN_DEFINITIONS.map(({ startTimes, ...run }) => {
    const dayShort = `${DAY_LABELS_JP[run.dayOfWeek]}曜`;
    const timeRaw = startTimes[SCHEDULE_SEASON];
    // 文章に埋め込むときの表記（例: 6:30）
    const timeLabel = timeRaw.replace(/^0/, '');
    return {
        ...SHARED_DETAILS,
        ...run,
        // 例: 2026年11月22日（日）
        startsOnLabel: run.startsOn ? formatStartsOn(run.startsOn, run.dayOfWeek) : null,
        day: `毎週${dayShort}`,
        dayShort,
        timeRaw,
        timeLabel,
        time: `${timeRaw}〜`,
        // 例: 日曜7:30
        dayTimeLabel: `${dayShort}${timeLabel}`,
        mapHref: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(run.map),
        scheduleHref: SCHEDULE_HREF,
        detailHref: `/locations/${run.id}`,
    };
});

export const FIRST_CHOICE_RUN = REGULAR_RUNS.find((run) => run.isFirstChoice);

export function getRegularRun(id) {
    return REGULAR_RUNS.find((run) => run.id === id);
}

// 例: 皇居・目黒川・代々木公園・駒沢公園・流山おおたかの森
export const RUN_PLACES_LABEL = REGULAR_RUNS.map((run) => run.place).join('・');

// 例: 東京の皇居・目黒川・代々木公園・駒沢公園と、千葉の流山おおたかの森
export const RUN_PLACES_BY_REGION_LABEL = [...new Set(REGULAR_RUNS.map((run) => run.regionName))]
    .map((regionName) => {
        const places = REGULAR_RUNS.filter((run) => run.regionName === regionName).map((run) => run.place);
        return `${regionName}の${places.join('・')}`;
    })
    .join('と、');

// 同じ曜日・同じ時刻に開催している、ほかの定例ラン（日曜の同時開催）
export function getConcurrentRuns(run) {
    return REGULAR_RUNS.filter((other) => (
        other.id !== run.id && other.dayOfWeek === run.dayOfWeek && other.timeRaw === run.timeRaw
    ));
}

// 同時開催の組。例: [[代々木公園ラン, 駒沢公園ラン, おおたかの森ラン]]
export const CONCURRENT_RUN_GROUPS = REGULAR_RUNS
    .filter((run, index) => (
        getConcurrentRuns(run).length > 0
        && REGULAR_RUNS.findIndex((other) => other.dayOfWeek === run.dayOfWeek && other.timeRaw === run.timeRaw) === index
    ))
    .map((run) => [run, ...getConcurrentRuns(run)]);

// Stravaに次回イベントが無いときのフォールバックに使う、次回の開始日時
// 開始日（startsOn）がまだ先の定例ランは、開始日の回を返す。
export function getNextRunStart(run, now = new Date()) {
    const firstDay = run.startsOn ? new Date(`${run.startsOn}T00:00:00+09:00`) : null;
    return getNextWeeklyOccurrence(
        { dayOfWeek: run.dayOfWeek, time: run.timeRaw, durationMinutes: RUN_DURATION_MINUTES },
        firstDay > now ? firstDay : now
    );
}

// イベント名のうち、開催場所を読み取る部分。
// 「おおたかの森で日の出ラン（代々木・駒沢同時開催）」のように、かっこ書きでほかの拠点に
// 触れていることがあるので、かっこの中は場所の判定に使わない。
function getPlacePartOfTitle(title = '') {
    return title.replace(/[（(][^）)]*[）)]/g, '');
}

// イベント名に入っている場所（titlePattern）から、定例ランを返す。読み取れなければ null。
export function getRunByEventTitle(title, runs = REGULAR_RUNS) {
    const placePart = getPlacePartOfTitle(title || '');
    return runs.find((run) => run.titlePattern.test(placePart)) || null;
}

// Stravaのイベントが、どの定例ランの回かを返す。日曜のように同じ曜日に複数の拠点があるときは、
// イベント名に入っている場所で見分ける。場所が読み取れないイベントは、
// その曜日で先に定義した定例ランの回として扱う。定例の曜日でなければ null。
export function getRunForEvent(event) {
    const sameDayRuns = REGULAR_RUNS.filter((run) => run.dayOfWeek === event?.dayOfWeek);
    return getRunByEventTitle(event?.title, sameDayRuns) || sameDayRuns[0] || null;
}

// Stravaの直近イベント（開始日時順）から、その定例ランの回にあたる最初の1件を返す
export function findUpcomingEventForRun(events, run) {
    return events.find((event) => getRunForEvent(event)?.id === run.id) || null;
}

// 平日開催の回の開始時刻（例: 6:30）。「平日6:30の回」のような文章に使う。
export const WEEKDAY_TIME_LABEL = [
    ...new Set(REGULAR_RUNS.filter((run) => run.dayOfWeek >= 1 && run.dayOfWeek <= 5).map((run) => run.timeLabel)),
].join('・');

// 例: 水曜の皇居ランと木曜の目黒川ランは6:30、日曜の代々木公園ラン・駒沢公園ラン・おおたかの森ランは7:30
// 開始時刻が同じ回は「と」でまとめる。曜日も同じなら「・」でつなぎ、曜日は最初の1回だけ書く。
export function describeStartTimes() {
    const groups = [];
    for (const run of REGULAR_RUNS) {
        const last = groups.at(-1);
        if (last?.timeLabel === run.timeLabel) last.runs.push(run);
        else groups.push({ timeLabel: run.timeLabel, runs: [run] });
    }
    return groups
        .map(({ timeLabel, runs }) => {
            const names = [];
            runs.forEach((run, index) => {
                if (runs[index - 1]?.dayOfWeek === run.dayOfWeek) names[names.length - 1] += `・${run.name}`;
                else names.push(`${run.dayShort}の${run.name}`);
            });
            return `${names.join('と')}は${timeLabel}`;
        })
        .join('、');
}

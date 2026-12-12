import { PHOTOGRAPHY_POLICY } from '../lib/communityPolicy';
import Link from './SiteLink';

const questions = [
    ['荷物は預けられますか？', '荷物がある方は、集合前に駅のコインロッカーや近くのランニングステーションをご利用ください。'],
    ['雨の日も走りますか？', '雨天時は中止になることがあります。家を出る前にInstagramかStravaで開催をご確認ください。'],
    ['写真や動画に写りますか？', PHOTOGRAPHY_POLICY.standard + PHOTOGRAPHY_POLICY.participant],
    ['参加費や予約は必要ですか？', '参加は無料です。予約や事前の連絡もいりません。走れる服装で開始5分前に集合場所へお越しください。'],
    ['ひとりで参加しても大丈夫ですか？', 'ひとりで参加する人も多くいます。話しながら走っても、静かに自分のペースで走っても大丈夫です。'],
    ['初心者でもついていけますか？', '1kmあたり6〜7分台が目安です。途中で歩いたり、短い距離で切り上げたりできます。迷ったら日曜の代々木公園がおすすめです。'],
    ['いつ、どこで走りますか？', '水曜は皇居、木曜は目黒川、日曜は代々木公園・駒沢公園・流山おおたかの森で走ります。距離は会場によって約2〜5kmです。'],
    ['StravaやLumaの登録は必要ですか？', 'どちらも任意です。Stravaでは全会場の予定や中止のお知らせを確認できます。'],
    ['走った後はどうなりますか？', '自由解散です。予定があればそのまま帰れます。時間がある人でカフェに寄ることもあります。'],
];

export function Questions({ brief = false }) {
    return (
        <div className="hn-questions">
            {questions.slice(0, brief ? 3 : undefined).map(([question, answer], index) => (
                <details key={question}>
                    <summary>{question}</summary>
                    <p>{answer}
                        {index === 1 && <>　<a href="https://www.instagram.com/hinode_run/">Instagram</a>　<a href="https://www.strava.com/clubs/hinode">Strava</a></>}
                        {index === 6 && <>　<Link href="/schedule">開催日程を見る</Link></>}
                    </p>
                </details>
            ))}
        </div>
    );
}

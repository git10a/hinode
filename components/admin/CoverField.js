'use client';

import { useEffect, useState } from 'react';
import { BACKGROUNDS, sameCover, shortTitle } from '@/lib/cms/cover';
import { renderCover } from './renderCover';
import { uploadImage, uploadPreparedImage } from './uploadImage';
import styles from './admin.module.css';

// 再編集では元写真を使い、本文だけの保存では既存JPEGをそのまま再利用する。
export async function saveCover(cover, thumbnail) {
    if (!cover.text && !thumbnail && cover.auto) return null;
    if (sameCover(cover, thumbnail?.cover)) return { ...thumbnail, cover };
    const jpeg = await renderCover(cover);
    const image = await uploadPreparedImage(new File([jpeg], 'cover.jpg', { type: 'image/jpeg' }));
    return { ...image, cover };
}

function Preview({ cover, thumbnail }) {
    const [preview, setPreview] = useState(null);
    const existing = sameCover(cover, thumbnail?.cover) ? thumbnail.url : '';
    useEffect(() => {
        if (existing) return;
        let cancelled = false;
        let url;
        const timer = setTimeout(async () => {
            try {
                const blob = await renderCover(cover);
                if (cancelled) return;
                url = URL.createObjectURL(blob);
                setPreview({ cover, url });
            } catch {
                if (!cancelled) setPreview({ cover, error: true });
            }
        }, 200);
        return () => {
            cancelled = true;
            clearTimeout(timer);
            if (url) URL.revokeObjectURL(url);
        };
    }, [cover, existing]);

    const current = preview?.cover === cover ? preview : null;
    const src = existing || current?.url;
    return (
        <div className={styles.coverPreview}>
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element -- ローカルで生成したJPEGを原寸比で確認
                <img src={src} alt="共有画像のプレビュー" width="1200" height="630" />
            ) : (
                <span role="status">{current?.error ? '背景を読み込めません。別の写真を選んでください。' : 'プレビューを作成中…'}</span>
            )}
        </div>
    );
}

export default function CoverField({ title, input, cover, thumbnail, onChange, busy, setBusy, onError }) {
    async function upload(event) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setBusy(true);
        try {
            const image = await uploadImage(file, { purpose: 'cover' });
            onChange({ photo: image.url, position: 50 });
        } catch (error) {
            onError(error.message);
        } finally {
            setBusy(false);
        }
    }

    const autoLabel = cover.auto && BACKGROUNDS.find(item => item.photo === cover.photo)?.label;
    const custom = input.photo?.startsWith('/media/') ? input.photo : thumbnail?.cover?.photo || thumbnail?.url;
    return (
        <div className={styles.coverEditor}>
            <div>
                <span className={styles.label}>サムネイル・OGP</span>
                <Preview cover={cover} thumbnail={thumbnail} />
                <span className={styles.hint}>保存時に一覧・記事・SNS用の画像を自動生成します。</span>
            </div>
            <div>
                <label className={styles.field}>
                    <span className={styles.label}>画像の見出し</span>
                    <input className={styles.input} value={input.caption || ''} maxLength={28}
                        onChange={e => onChange({ caption: e.target.value })}
                        placeholder={shortTitle(title) || '記事タイトルから自動作成'} />
                    <span className={styles.hint}>空欄でタイトルから自動作成。短く伝えたい時は28文字まで入力できます。</span>
                </label>
                <label className={styles.field}>
                    <span className={styles.label}>背景写真</span>
                    <select className={styles.input} value={input.photo || ''} disabled={busy}
                        onChange={e => onChange({ photo: e.target.value, position: undefined, savedPhoto: undefined })}>
                        <option value="">タイトルから自動選択{autoLabel && '（' + autoLabel + '）'}</option>
                        {custom?.startsWith('/media/') && <option value={custom}>アップロードした写真</option>}
                        {BACKGROUNDS.map(item => <option key={item.photo} value={item.photo}>{item.label}</option>)}
                    </select>
                </label>
                <div className={styles.inlineActions}>
                    <label className={styles.secondaryButton}>
                        {busy ? '送信中…' : '写真をアップロード'}
                        <input type="file" accept="image/*" className={styles.visuallyHidden} onChange={upload} disabled={busy} />
                    </label>
                    <label className={styles.coverPosition}>上下位置
                        <input type="range" min="0" max="100" value={cover.position}
                            onChange={e => onChange({ position: Number(e.target.value) })} />
                    </label>
                </div>
            </div>
        </div>
    );
}

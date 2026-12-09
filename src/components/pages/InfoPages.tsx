/**
 * サイト案内・法務ページ群（ASOBIBAについて / プライバシーポリシー / お問い合わせ / サイト利用上の注意）
 * 仕様書 §4-1, §9-3, §11 に準拠したコンテンツと入力バリデーション付きお問い合わせフォームを提供します。
 */

import React, { useState } from 'react';
import { AppConfig, PageRoute } from '../../core/AppConfig';
import { AdSlot } from '../common/AdSlot';
import { PixelInfoIcon, PixelMailIcon, PixelShieldIcon } from '../common/PixelArtIcons';
import { RetroButton } from '../common/RetroButton';
import { SectionRibbon } from '../common/SectionRibbon';

export interface InfoPageProps {
  route: PageRoute.ABOUT | PageRoute.PRIVACY | PageRoute.CONTACT | PageRoute.TERMS;
  onBackHome: () => void;
}

export const InfoPages: React.FC<InfoPageProps> = ({ route, onBackHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('ゲームの感想・ご要望');
  const [message, setMessage] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault();
    setErrorText(null);

    if (!name.trim()) {
      setErrorText('お名前（ニックネーム可）を入力してください。');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorText('有効なメールアドレスを入力してください。');
      return;
    }
    if (message.trim().length < 5) {
      setErrorText('お問い合わせ内容は5文字以上で入力してください。');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="asobiba-container py-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-xl)]">
      <div className="flex items-center justify-between gap-[var(--asobiba-space-md)]">
        <RetroButton variant="cream" size="sm" onClick={onBackHome}>
          ← トップへ戻る
        </RetroButton>
        <span className="font-pixel text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-muted)]">
          Ver. {AppConfig.VERSION}
        </span>
      </div>

      {route === PageRoute.ABOUT && (
        <section className="space-y-[var(--asobiba-space-lg)]">
          <SectionRibbon
            title="ASOBIBAについて"
            subtitle={AppConfig.CATCHPHRASE}
            color="orange"
            icon={<PixelInfoIcon size={20} />}
          />

          <div className="asobiba-card p-[var(--asobiba-space-lg)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)] leading-relaxed">
            <h3 className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-text-primary)]">
              大人も子どもも、ちょっとした空き時間に楽しめるミニゲーム広場
            </h3>
            <p className="text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-secondary)]">
              <strong>{AppConfig.SITE_NAME}（{AppConfig.SITE_NAME_JA}）</strong>は、Webブラウザからアクセスするだけで手軽に遊べる短時間型ミニゲームを集めた総合ゲームプラットフォームです。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--asobiba-space-md)] pt-[var(--asobiba-space-xs)]">
              <div className="p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)]">
                <h4 className="font-black text-[length:var(--asobiba-text-base)] mb-[var(--asobiba-space-xxs)]">
                  完全無料・登録不要
                </h4>
                <p className="text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)]">
                  会員登録・ログイン・アプリインストール・課金は一切不要。開いた瞬間に遊べます。
                </p>
              </div>
              <div className="p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)]">
                <h4 className="font-black text-[length:var(--asobiba-text-base)] mb-[var(--asobiba-space-xxs)]">
                  1プレイ30秒〜5分
                </h4>
                <p className="text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)]">
                  フォーチュンホイールなどの運試しから、脳トレ・パズルまで幅広い世代が楽しめます。
                </p>
              </div>
              <div className="p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)]">
                <h4 className="font-black text-[length:var(--asobiba-text-base)] mb-[var(--asobiba-space-xxs)]">
                  PC・スマホ両対応
                </h4>
                <p className="text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)]">
                  16bitドット絵の懐かしい世界観を、PCでもスマートフォン・タブレットでも快適にプレイできます。
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {route === PageRoute.PRIVACY && (
        <section className="space-y-[var(--asobiba-space-lg)]">
          <SectionRibbon
            title="プライバシーポリシー"
            subtitle="安心して遊んでいただくために"
            color="purple"
            icon={<PixelShieldIcon size={20} />}
          />

          <div className="asobiba-card p-[var(--asobiba-space-lg)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)] text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-secondary)] leading-relaxed">
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xxs)]">
                1. 個人情報の取り扱いについて
              </h3>
              <p>
                ASOBIBA（以下「当サイト」）では、会員登録やログイン機能を設けておらず、不要な個人情報を収集しません。ゲームの処理はすべてご利用のブラウザ内で完結します。
              </p>
            </div>
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xxs)]">
                2. 端末内保存データ（LocalStorage）について
              </h3>
              <p>
                ハイスコアや効果音ON/OFF設定、ルーレットの直近履歴などを快適にご利用いただくため、ブラウザのLocalStorage機能を使用します。これらのデータはお客様の端末内のみに保存され、外部サーバーへ送信されることはありません。
              </p>
            </div>
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xxs)]">
                3. 広告の配信・Cookieについて
              </h3>
              <p>
                当サイトでは、Google AdSense等の第三者配信広告サービスを利用する場合があります。広告配信事業者は、ユーザーの興味に応じた広告を表示するためにCookieを使用することがあります。Cookieを無効にする設定およびGoogleアドセンスに関する詳細は、Googleの広告ポリシーをご確認ください。
              </p>
            </div>
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xxs)]">
                4. 免責事項
              </h3>
              <p>
                当サイトに掲載されたコンテンツおよびゲームの利用によって生じた損害等について、当サイトは一切の責任を負いかねます。あらかじめご了承ください。
              </p>
            </div>
          </div>
        </section>
      )}

      {route === PageRoute.TERMS && (
        <section className="space-y-[var(--asobiba-space-lg)]">
          <SectionRibbon
            title="サイト利用上の注意"
            subtitle="ご利用環境とお願い"
            color="indigo"
            icon={<PixelInfoIcon size={20} />}
          />

          <div className="asobiba-card p-[var(--asobiba-space-lg)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)] text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-secondary)] leading-relaxed">
            <ul className="list-disc pl-5 space-y-[var(--asobiba-space-xs)]">
              <li>当サイトのミニゲームはすべて無料で遊べます。ゲーム内課金は一切ありません。</li>
              <li>推奨ブラウザ：Google Chrome、Microsoft Edge、Safari、Firefox（最新版）、iOS Safari、Android Chrome。</li>
              <li>ブラウザのキャッシュ・サイトデータを消去すると、端末内に保存されたハイスコアや履歴がリセットされます。</li>
              <li>当サイト内のデザイン・プログラム・文章・ドット絵グラフィックの無断転載および二次配布はご遠慮ください。</li>
            </ul>
          </div>
        </section>
      )}

      {route === PageRoute.CONTACT && (
        <section className="space-y-[var(--asobiba-space-lg)]">
          <SectionRibbon
            title="お問い合わせ"
            subtitle="ご意見・不具合報告はこちらから"
            color="gold"
            icon={<PixelMailIcon size={20} />}
          />

          <div className="asobiba-card p-[var(--asobiba-space-lg)] sm:p-[var(--asobiba-space-xl)]">
            {submitted ? (
              <div className="text-center py-[var(--asobiba-space-lg)] space-y-[var(--asobiba-space-md)]">
                <h3 className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-status-success)]">
                  お問い合わせ内容を受け付けました！
                </h3>
                <p className="text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)]">
                  {name}様、ご連絡ありがとうございます。内容を確認のうえ今後のASOBIBA運営に活かしてまいります。
                </p>
                <RetroButton
                  variant="orange"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                >
                  新しいお問い合わせを作成
                </RetroButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-[var(--asobiba-space-md)]" noValidate>
                {errorText && (
                  <div
                    role="alert"
                    className="p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-status-error)] bg-[var(--asobiba-card-bg-tint)] text-[var(--asobiba-status-error)] font-bold text-[length:var(--asobiba-text-sm)]"
                  >
                    {errorText}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-extrabold text-[length:var(--asobiba-text-sm)] mb-[var(--asobiba-space-xxs)]"
                  >
                    お名前（ニックネーム可）
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例：あそびば太郎"
                    className="w-full px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] min-h-[44px] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-extrabold text-[length:var(--asobiba-text-sm)] mb-[var(--asobiba-space-xxs)]"
                  >
                    メールアドレス
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] min-h-[44px] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-category"
                    className="block font-extrabold text-[length:var(--asobiba-text-sm)] mb-[var(--asobiba-space-xxs)]"
                  >
                    お問い合わせ種別
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] min-h-[44px] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg)]"
                  >
                    <option value="ゲームの感想・ご要望">ゲームの感想・ご要望</option>
                    <option value="不具合のご報告">不具合のご報告</option>
                    <option value="その他のお問い合わせ">その他のお問い合わせ</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-extrabold text-[length:var(--asobiba-text-sm)] mb-[var(--asobiba-space-xxs)]"
                  >
                    お問い合わせ内容
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="ご意見や不具合の詳細をご記入ください。"
                    className="w-full px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg)]"
                  />
                </div>

                <div className="pt-[var(--asobiba-space-xs)]">
                  <RetroButton type="submit" variant="pink" size="md">
                    送信内容を確認して送る
                  </RetroButton>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      <AdSlot compact />
    </div>
  );
};

# AGENTS.md（Expo版｜Nomap）

Next.js 版で確立した体験を Expo/React Native へ移植するためのミニマル指針。追加仕様は PRD 更新後に検討する。

## 1. プロダクトゴール
- **「地図を表示しない旅ガイド」**をネイティブで実装（方向＋距離のみ表示）。
- 既存 Web 版の検索／候補表示／コンパス制御／権限誘導／Places API 連携を等価移植。
- UI トーン：背景 #000、テキスト #fff、アクセント #ff2d55。
- EAS Build + OTA 配信を想定し、壊れにくく保守しやすい構成にする。

## 2. 運用原則
- **最小実装**：要件外は追加しない。
- **共通化**：Next.js 版の関数・型をそのまま `src/lib` 等へ移植。
- **定量厳守**：角度量子化・デバウンス等は既定値を変えない。
- **安全優先**：API キーは `.env`、HTTPS のみ、ログや端末に個人情報・キーを残さない。

## 3. スコープとスタック
- Expo SDK 49+ / React Native / TypeScript
- React Navigation（Stack）
- `expo-location`, `expo-sensors`（Magnetometer & DeviceMotion）
- テスト：Jest + React Native Testing Library
- ビルド：EAS Build（iOS / Android）、OTA 更新

## 4. UI & 画面構成
- **SearchScreen**：Google Places API v1（`places:searchText` / `places/{id}`）
  - 候補リストは 3 列（左：ピン＋距離 km/m、中：名称＋住所 各1行、右：矢印アイコン）。
  - 入力欄は丸角、候補カードは 2 行グリッド。
- **CompassScreen**：中央矢印＋距離ラベル＋方角ラベル、到着時のみトースト表示。
- **PermissionsScreen**：位置・方位センサー許可のネイティブ誘導。
- **FooterNav**：`© 2025 Trift合同会社` ＋ `Privacy / Terms / Legal / Contact`（Linking または WebView）。

## 5. コアロジック（Hooks）
- `usePlacesSearch`
  - 入力 200ms デバウンス。座標／自然文／Google マップ共有リンクを解析（`parseTargetInput` 同等）。
  - Places API はクライアントから `fetch`。セッショントークン維持。
  - リクエスト共通：`locationBias=30km`、`language=ja`、`region=JP`、FieldMask は必要最小限。
  - 現在地＋同一クエリでキャッシュ。距離ソート。ヒット数 1 件でも自動確定しない。
- `useCurrentPosition`
  - `watchPositionAsync` を高精度設定で利用。権限要求と設定画面誘導（iOS/Android）。
  - 測位 `accuracy` を距離判定に反映。
- `useHeadingSensor`
  - Magnetometer/DeviceMotion を併用。iOS コンパス許可ダイアログ制御。
  - 角度アンラップ（-∞〜∞ → 0–360）。
- `useCompassController`
  - 角度アンラップ、7° 量子化、±180° ヒステリシス、16°/frame 回転制限。
  - 距離判定：`distance <= max(10m, accuracy * 1.2)` で一度だけ到着トースト。

## 6. データ & セキュリティ
- `.env`: `EXPO_PUBLIC_PLACES_API_KEY`（クライアント読取のみ）。
- HTTPS 通信必須。位置履歴は保持しない。
- ログはセンサー利用可否・API 失敗種別などの軽量情報のみ。PII/キーは出力禁止。

## 7. フォルダ構成
```
/src
  /components   // SearchBox, StatusCard, CompassArrow, FooterNav など
  /hooks        // usePlacesSearch, useCurrentPosition, useHeadingSensor, useCompassController
  /lib          // 角度・距離・FieldMask・SessionToken 等のユーティリティ
  /screens      // SearchScreen, CompassScreen, PermissionsScreen
  /theme        // colors, spacing, typography
/app            // React Navigation エントリ（Expo Router は未使用）
```

## 8. デリバリーチェックリスト
1. `expo-doctor` green、lint/test 通過。
2. 3 画面遷移が実機で確認できる。
3. SearchBox：200ms デバウンス・距離ソート・手動選択のみで確定。
4. Places API：`.env` からキー読取／FieldMask 最適化／Bias・ja・JP 付与／失敗時は UI 通知。
5. 位置ウォッチ：高精度測位・権限拒否後の復帰動線を実装。
6. 方位センサー：0–360° 表示、滑らかな回転。
7. コンパス制御：量子化・ヒステリシス・16°/frame 限定、到着トーストは一回のみ。
8. StatusCard：位置・方位の各許可状態で一貫した UI。
9. フッターナビ：コピーライトと各リンクが動作。
10. Hooks および角度/距離計算の境界テストが安定合格。
11. EAS（iOS/Android）でアイコン・スプラッシュ・権限文言を設定し、アルファビルドを配布。
12. パフォーマンス最適化：不要再レンダ抑制、エラーハンドリングで落ちない、低速端末で ~60fps。

## 9. 非対象 & テレメトリ
- 非対象：地図表示、経路案内、オフライン保存、大規模分析、サーバー移行、多言語対応。
- テレメトリはクラッシュ抑制目的の最小限に留め、個人特定情報は収集しない。

# 許可モーダル全パターンテスト実装

## テスト環境セットアップ

### 必要なパッケージのインストール

```bash
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native @types/jest jest-expo
```

### テスト実行

```bash
# すべてのテストを実行
npm test

# ウォッチモードで実行
npm run test:watch

# カバレッジレポートを生成
npm run test:coverage
```

## テストファイル構成

### 1. 基本状態パターンテスト

- `src/components/__tests__/PermissionModal.test.tsx`
  - 9種類の基本状態パターン（prompt/prompt, granted/prompt, prompt/granted, granted/granted, denied/prompt, prompt/denied, denied/granted, granted/denied, denied/denied）
  - チェック中状態のテスト
  - ユーザー操作のテスト

### 2. ユーザー操作フローテスト

- `src/components/__tests__/PermissionModal.flow.test.tsx`
  - 操作フロー1: 初回起動から全許可まで
  - 操作フロー2: 初回拒否→設定画面から許可
  - 操作フロー3: ガイドモーダル表示
  - エッジケーステスト

### 3. フックテスト

- `src/hooks/__tests__/useCurrentPosition.test.ts`
  - 初期状態のテスト
  - 権限状態パターン（granted, prompt, denied）
  - 権限リクエストのテスト
  - アプリフォアグラウンド復帰のテスト
  - 位置情報ウォッチのテスト

- `src/hooks/__tests__/useHeadingSensor.test.ts`
  - 初期状態のテスト
  - 権限状態パターン（granted, prompt, denied）
  - 権限リクエストのテスト
  - アプリフォアグラウンド復帰のテスト
  - 方位センサーウォッチのテスト

### 4. 画面テスト

- `src/screens/__tests__/SearchScreen.test.tsx`
  - モーダル表示条件のテスト（9パターン）
  - ガイドモーダル表示のテスト
  - チェック中状態のテスト

- `src/screens/__tests__/SearchScreen.flow.test.tsx`
  - エッジケース2: 両方許可済み時のモーダル非表示
  - エッジケース3: ガイドモーダル表示中の状態変更
  - 操作フロー4: アプリフォアグラウンド復帰
  - チェック中状態の変更テスト

## テストカバレッジ

### 基本状態パターン（9パターン）

1. ✅ prompt/prompt - 両方未取得
2. ✅ granted/prompt - 位置情報のみ許可済み
3. ✅ prompt/granted - 方位センサーのみ許可済み
4. ✅ granted/granted - 両方許可済み（モーダル非表示）
5. ✅ denied/prompt - 位置情報拒否、方位センサー未取得
6. ✅ prompt/denied - 位置情報未取得、方位センサー拒否
7. ✅ denied/granted - 位置情報拒否、方位センサー許可済み
8. ✅ granted/denied - 位置情報許可済み、方位センサー拒否
9. ✅ denied/denied - 両方拒否

### チェック中状態

- ✅ locationChecking=true の時の表示
- ✅ headingChecking=true の時の表示
- ✅ 両方checking=true の時の表示

### ユーザー操作フロー

- ✅ 初回起動から全許可まで
- ✅ 初回拒否→設定画面から許可
- ✅ ガイドモーダル表示
- ✅ アプリフォアグラウンド復帰

### エッジケース

- ✅ チェック中に状態変更
- ✅ 両方許可済み時のモーダル非表示
- ✅ ガイドモーダル表示中の状態変更

## モック実装

### jest.setup.js

以下のモジュールがモックされています：

- `expo-location`: `getForegroundPermissionsAsync`, `requestForegroundPermissionsAsync`, `watchPositionAsync`, `watchHeadingAsync`
- `expo-sensors`: `DeviceMotion.getPermissionsAsync`, `DeviceMotion.requestPermissionsAsync`, `Magnetometer.isAvailableAsync`
- `expo-router`: `useRouter`
- `react-native/Linking`: `openURL`, `openSettings`
- `react-native/AppState`: `addEventListener`, `removeEventListener`

## 実機テスト項目

以下の項目は実機での手動テストが必要です：

### iOS実機テスト

- [ ] 位置情報許可ダイアログの表示
- [ ] 方位センサー許可ダイアログの表示（iOS 13+）
- [ ] 設定画面への遷移
- [ ] 設定画面から戻った時の状態更新
- [ ] アプリを閉じて再起動した時の状態保持

### Android実機テスト

- [ ] 位置情報許可ダイアログの表示
- [ ] 方位センサー許可（設定画面のみ）
- [ ] 設定画面への遷移
- [ ] 設定画面から戻った時の状態更新
- [ ] アプリを閉じて再起動した時の状態保持

## 注意事項

1. **Expo Goの制限**: 設定画面から戻った時にアプリが閉じる動作はExpo Goの制限による可能性があるため、実機ビルドでも確認が必要
2. **状態の非同期更新**: `isChecking`状態と権限状態の更新タイミングを考慮
3. **モーダルの表示条件**: `showPermissionModal && !guideVisible`の条件を正確にテスト
4. **AppStateイベント**: フォアグラウンド復帰時の`refreshPermission()`呼び出しを確認



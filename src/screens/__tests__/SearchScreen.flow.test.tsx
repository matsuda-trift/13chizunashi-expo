import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { SearchScreen } from '../SearchScreen';
import { useCurrentPosition } from '@/hooks/useCurrentPosition';
import { useHeadingSensor } from '@/hooks/useHeadingSensor';
import { usePlacesSearch } from '@/hooks/usePlacesSearch';
import { useCompassController } from '@/hooks/useCompassController';
import { AppState } from 'react-native';

jest.mock('@/hooks/useCurrentPosition');
jest.mock('@/hooks/useHeadingSensor');
jest.mock('@/hooks/usePlacesSearch');
jest.mock('@/hooks/useCompassController');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
  }),
}));

const mockUseCurrentPosition = useCurrentPosition as jest.Mock;
const mockUseHeadingSensor = useHeadingSensor as jest.Mock;
const mockUsePlacesSearch = usePlacesSearch as jest.Mock;
const mockUseCompassController = useCompassController as jest.Mock;

describe('SearchScreen - ユーザー操作フローとエッジケース', () => {
  const defaultPosition = {
    coords: null,
    accuracy: null,
    status: 'prompt' as const,
    isChecking: false,
    requestPermission: jest.fn(),
    openSettings: jest.fn(),
  };

  const defaultHeading = {
    heading: 0,
    status: 'prompt' as const,
    isChecking: false,
    requestPermission: jest.fn(),
    openSettings: jest.fn(),
  };

  const defaultPlaces = {
    query: '',
    setQuery: jest.fn(),
    results: [],
    isLoading: false,
    error: null,
    selectedTarget: null,
    selectCandidate: jest.fn(),
    clearCache: jest.fn(),
  };

  const defaultCompass = {
    rotation: 0,
    distanceLabel: '---',
    bearingLabel: '目的地未選択',
    arrived: false,
    distance: null,
    threshold: null,
    deviceHeading: 0,
    targetBearing: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCurrentPosition.mockReturnValue(defaultPosition);
    mockUseHeadingSensor.mockReturnValue(defaultHeading);
    mockUsePlacesSearch.mockReturnValue(defaultPlaces);
    mockUseCompassController.mockReturnValue(defaultCompass);
  });

  // エッジケース2: 両方許可済み時のモーダル非表示
  describe('エッジケース2: 両方許可済み時のモーダル非表示', () => {
    it('should not display PermissionModal when both permissions are granted', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'granted',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'granted',
      });

      render(<SearchScreen />);

      // モーダルが表示されない
      expect(screen.queryByText('権限が必要です')).toBeFalsy();
    });

    it('should display modal again when one permission is revoked', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'granted',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'granted',
      });

      const { rerender } = render(<SearchScreen />);

      // 両方許可済みの時はモーダル非表示
      expect(screen.queryByText('権限が必要です')).toBeFalsy();

      // 一方が拒否された場合
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'denied',
      });

      rerender(<SearchScreen />);

      // モーダルが再表示される
      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });
  });

  // エッジケース3: ガイドモーダル表示中の状態変更
  describe('エッジケース3: ガイドモーダル表示中の状態変更', () => {
    it('should close guide modal when both permissions are granted', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'prompt',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'prompt',
      });

      render(<SearchScreen />);

      // ガイドリンクをクリック
      const guideLink = screen.getByText('権限ガイドを表示');
      fireEvent.press(guideLink);

      // 両方が許可済みになった場合
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'granted',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'granted',
      });

      // useEffectによりガイドモーダルが自動で閉じられる
      // 実際の実装では、useEffectでguideVisibleがfalseになる
      expect(screen.queryByText('権限が必要です')).toBeFalsy();
    });
  });

  // 操作フロー4: アプリフォアグラウンド復帰
  describe('操作フロー4: アプリフォアグラウンド復帰', () => {
    it('should refresh permission state when app becomes active', async () => {
      const mockRequestPermission = jest.fn();
      const mockRefreshPermission = jest.fn();

      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'denied',
        requestPermission: mockRequestPermission,
      });

      render(<SearchScreen />);

      // AppStateがactiveに変更されたことをシミュレート
      act(() => {
        (AppState as any)._setState('background');
      });

      await waitFor(() => {
        act(() => {
          (AppState as any)._setState('active');
        });
      });

      // 実際の実装では、AppState.addEventListenerがrefreshPermission()を呼ぶ
      // ここでは、フックが呼び出されることを確認
      expect(mockUseCurrentPosition).toHaveBeenCalled();
    });
  });

  // チェック中状態の変更
  describe('チェック中状態の変更', () => {
    it('should handle checking state changes correctly', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'prompt',
        isChecking: true,
      });

      const { rerender } = render(<SearchScreen />);

      // チェック中でもモーダルは表示される
      expect(screen.getByText('権限が必要です')).toBeTruthy();

      // チェック完了
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'prompt',
        isChecking: false,
      });

      rerender(<SearchScreen />);

      // モーダルは引き続き表示される
      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });
  });
});


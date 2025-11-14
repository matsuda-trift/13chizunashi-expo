import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { SearchScreen } from '../SearchScreen';
import { useCurrentPosition } from '@/hooks/useCurrentPosition';
import { useHeadingSensor } from '@/hooks/useHeadingSensor';
import { usePlacesSearch } from '@/hooks/usePlacesSearch';
import { useCompassController } from '@/hooks/useCompassController';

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

describe('SearchScreen', () => {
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

  describe('モーダル表示条件', () => {
    // パターン1: 両方未取得（prompt/prompt）
    it('should display PermissionModal when both permissions are prompt', () => {
      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン2: 位置情報のみ許可済み（granted/prompt）
    it('should display PermissionModal when location is granted and heading is prompt', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'granted',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン3: 方位センサーのみ許可済み（prompt/granted）
    it('should display PermissionModal when location is prompt and heading is granted', () => {
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'granted',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン4: 両方許可済み（granted/granted）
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

      expect(screen.queryByText('権限が必要です')).toBeFalsy();
    });

    // パターン5: 位置情報拒否、方位センサー未取得（denied/prompt）
    it('should display PermissionModal when location is denied and heading is prompt', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'denied',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン6: 位置情報未取得、方位センサー拒否（prompt/denied）
    it('should display PermissionModal when location is prompt and heading is denied', () => {
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'denied',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン7: 位置情報拒否、方位センサー許可済み（denied/granted）
    it('should display PermissionModal when location is denied and heading is granted', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'denied',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'granted',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン8: 位置情報許可済み、方位センサー拒否（granted/denied）
    it('should display PermissionModal when location is granted and heading is denied', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'granted',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'denied',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });

    // パターン9: 両方拒否（denied/denied）
    it('should display PermissionModal when both permissions are denied', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        status: 'denied',
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        status: 'denied',
      });

      render(<SearchScreen />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });
  });

  describe('ガイドモーダル表示', () => {
    it('should hide PermissionModal when guide modal is visible', () => {
      render(<SearchScreen />);

      const guideLink = screen.getByText('権限ガイドを表示');
      fireEvent.press(guideLink);

      // PermissionGuideModalが表示されることを確認
      // 実際の実装では、guideVisible状態によりPermissionModalが非表示になる
      expect(screen.queryByText('権限が必要です')).toBeFalsy();
    });
  });

  describe('チェック中状態', () => {
    it('should handle checking state correctly', () => {
      mockUseCurrentPosition.mockReturnValue({
        ...defaultPosition,
        isChecking: true,
      });
      mockUseHeadingSensor.mockReturnValue({
        ...defaultHeading,
        isChecking: true,
      });

      render(<SearchScreen />);

      // チェック中でもモーダルは表示される
      expect(screen.getByText('権限が必要です')).toBeTruthy();
    });
  });

  describe('検索確定アクション', () => {
    it('単一候補時は検索キーで自動選択される', async () => {
      const candidate = {
        id: 'place-1',
        name: '東京タワー',
        address: '東京都港区',
        location: { latitude: 35.6586, longitude: 139.7454 },
        distanceMeters: 100,
      };
      const selectCandidate = jest.fn().mockResolvedValue(undefined);
      const setQuery = jest.fn();

      mockUsePlacesSearch.mockReturnValue({
        ...defaultPlaces,
        query: '東京タワー',
        setQuery,
        results: [candidate],
        selectCandidate,
        isLoading: false,
      });

      render(<SearchScreen />);

      const input = screen.getByPlaceholderText('（例）富士山');
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(selectCandidate).toHaveBeenCalledWith(candidate));
      expect(setQuery).toHaveBeenCalledWith('');
    });

    it('複数候補時は検索キーで自動選択されない', () => {
      const candidateA = {
        id: 'place-a',
        name: '東京タワー',
        address: '東京都港区',
      };
      const candidateB = {
        id: 'place-b',
        name: '東京スカイツリー',
        address: '東京都墨田区',
      };
      const selectCandidate = jest.fn().mockResolvedValue(undefined);

      mockUsePlacesSearch.mockReturnValue({
        ...defaultPlaces,
        query: '東京',
        results: [candidateA, candidateB],
        selectCandidate,
        isLoading: false,
      });

      render(<SearchScreen />);

      const input = screen.getByPlaceholderText('（例）富士山');
      fireEvent(input, 'submitEditing');

      expect(selectCandidate).not.toHaveBeenCalled();
    });
  });
});


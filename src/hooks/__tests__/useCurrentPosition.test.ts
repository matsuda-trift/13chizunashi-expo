import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useCurrentPosition } from '../useCurrentPosition';
import * as Location from 'expo-location';
import { AppState } from 'react-native';

jest.mock('expo-location');
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  const listeners: Array<(state: string) => void> = [];
  let currentState = 'active';

  return {
    ...RN,
    AppState: {
      currentState,
      addEventListener: jest.fn((event: string, listener: (state: string) => void) => {
        listeners.push(listener);
        return {
          remove: jest.fn(() => {
            const index = listeners.indexOf(listener);
            if (index > -1) {
              listeners.splice(index, 1);
            }
          }),
        };
      }),
      removeEventListener: jest.fn(),
      _setState: (state: string) => {
        currentState = state;
        listeners.forEach((listener) => listener(state));
      },
    },
    Linking: {
      openSettings: jest.fn(),
      openURL: jest.fn(),
    },
  };
});

describe('useCurrentPosition', () => {
  const mockGetForegroundPermissionsAsync = Location.getForegroundPermissionsAsync as jest.Mock;
  const mockRequestForegroundPermissionsAsync = Location.requestForegroundPermissionsAsync as jest.Mock;
  const mockWatchPositionAsync = Location.watchPositionAsync as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
      status: 'undetermined',
      canAskAgain: true,
    });
    mockWatchPositionAsync.mockResolvedValue({
      remove: jest.fn(),
    });
  });

  describe('初期状態', () => {
    it('should start with checking state', async () => {
      const { result } = renderHook(() => useCurrentPosition());

      expect(result.current.isChecking).toBe(true);
      
      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });
    });

    it('should have prompt status initially if permission is undetermined', async () => {
      mockGetForegroundPermissionsAsync.mockResolvedValue({
        granted: false,
        status: 'undetermined',
        canAskAgain: true,
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('prompt');
    });
  });

  describe('権限状態パターン', () => {
    it('should return granted status when permission is granted', async () => {
      mockGetForegroundPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('granted');
    });

    it('should return denied status when permission is denied', async () => {
      mockGetForegroundPermissionsAsync.mockResolvedValue({
        granted: false,
        status: 'denied',
        canAskAgain: false,
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('denied');
    });

    it('should return prompt status when permission can be asked again', async () => {
      mockGetForegroundPermissionsAsync.mockResolvedValue({
        granted: false,
        status: 'denied',
        canAskAgain: true,
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('prompt');
    });
  });

  describe('権限リクエスト', () => {
    it('should call requestForegroundPermissionsAsync when requestPermission is called', async () => {
      mockRequestForegroundPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await act(async () => {
        await result.current.requestPermission();
      });

      expect(mockRequestForegroundPermissionsAsync).toHaveBeenCalled();
    });

    it('should update status to granted after successful permission request', async () => {
      mockRequestForegroundPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await act(async () => {
        await result.current.requestPermission();
      });

      expect(result.current.status).toBe('granted');
    });
  });

  describe('アプリフォアグラウンド復帰', () => {
    it('should refresh permission state when app becomes active', async () => {
      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      const initialCallCount = mockGetForegroundPermissionsAsync.mock.calls.length;

      // AppStateがactiveに変更されたことをシミュレート
      act(() => {
        (AppState as any)._setState('active');
      });

      await waitFor(() => {
        expect(mockGetForegroundPermissionsAsync.mock.calls.length).toBeGreaterThan(initialCallCount);
      });
    });
  });

  describe('位置情報ウォッチ', () => {
    it('should start watching when permission is granted', async () => {
      mockGetForegroundPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const mockCallback = jest.fn();
      mockWatchPositionAsync.mockResolvedValue({
        remove: jest.fn(),
      });

      const { result } = renderHook(() => useCurrentPosition());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await waitFor(() => {
        expect(mockWatchPositionAsync).toHaveBeenCalled();
      });
    });
  });
});



import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useHeadingSensor } from '../useHeadingSensor';
import { DeviceMotion, Magnetometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { AppState } from 'react-native';

jest.mock('expo-sensors');
jest.mock('expo-location');
jest.mock('@/lib/logger', () => ({
  logWarn: jest.fn(),
}));
describe('useHeadingSensor', () => {
  const mockGetPermissionsAsync = DeviceMotion.getPermissionsAsync as jest.Mock;
  const mockRequestPermissionsAsync = DeviceMotion.requestPermissionsAsync as jest.Mock;
  const mockIsAvailableAsync = Magnetometer.isAvailableAsync as jest.Mock;
  const mockWatchHeadingAsync = Location.watchHeadingAsync as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetPermissionsAsync.mockResolvedValue({
      granted: false,
      status: 'undetermined',
      canAskAgain: true,
    });
    mockIsAvailableAsync.mockResolvedValue(true);
    mockWatchHeadingAsync.mockResolvedValue({
      remove: jest.fn(),
    });
  });

  describe('初期状態', () => {
    it('should start with checking state', async () => {
      const { result } = renderHook(() => useHeadingSensor());

      expect(result.current.isChecking).toBe(true);
      
      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });
    });

    it('should have prompt status initially if permission is undetermined', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: false,
        status: 'undetermined',
        canAskAgain: true,
      });

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('prompt');
    });
  });

  describe('権限状態パターン', () => {
    it('should return granted status when permission is granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('granted');
    });

    it('should return denied status when permission is denied', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: false,
        status: 'denied',
        canAskAgain: false,
      });

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('denied');
    });

    it('should return denied status when sensor is not available', async () => {
      mockIsAvailableAsync.mockResolvedValue(false);

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.status).toBe('denied');
    });
  });

  describe('権限リクエスト', () => {
    it('should call requestPermissionsAsync when requestPermission is called', async () => {
      mockRequestPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });
      // requestPermissionsAsyncが存在する場合のモック
      (DeviceMotion as any).requestPermissionsAsync = mockRequestPermissionsAsync;

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await act(async () => {
        await result.current.requestPermission();
      });

      expect(mockRequestPermissionsAsync).toHaveBeenCalled();
    });

    it('should update status to granted after successful permission request', async () => {
      mockRequestPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });
      (DeviceMotion as any).requestPermissionsAsync = mockRequestPermissionsAsync;

      const { result } = renderHook(() => useHeadingSensor());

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
      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      const initialCallCount = mockGetPermissionsAsync.mock.calls.length;

      // AppStateがactiveに変更されたことをシミュレート
      act(() => {
        (AppState as any)._setState('active');
      });

      await waitFor(() => {
        expect(mockGetPermissionsAsync.mock.calls.length).toBeGreaterThan(initialCallCount);
      });
    });
  });

  describe('方位センサーウォッチ', () => {
    it('should start watching when permission is granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await waitFor(() => {
        expect(result.current.status).toBe('granted');
      });

      await waitFor(() => {
        expect(mockWatchHeadingAsync).toHaveBeenCalled();
      });
    });

    it('should wait for location permission before starting heading watch', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });

      const { rerender, result } = renderHook(
        (props: { locationStatus: 'prompt' | 'granted' }) =>
          useHeadingSensor({ locationStatus: props.locationStatus }),
        {
          initialProps: { locationStatus: 'prompt' },
        }
      );

      await waitFor(() => {
        expect(result.current.status).toBe('granted');
      });

      expect(mockWatchHeadingAsync).not.toHaveBeenCalled();

      rerender({ locationStatus: 'granted' });

      await waitFor(() => {
        expect(mockWatchHeadingAsync).toHaveBeenCalled();
      });
    });

    it('should keep granted status when watchHeadingAsync fails', async () => {
      mockGetPermissionsAsync.mockResolvedValue({
        granted: true,
        status: 'granted',
      });
      mockWatchHeadingAsync.mockRejectedValueOnce(new Error('failed'));

      const { result } = renderHook(() => useHeadingSensor());

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      await waitFor(() => {
        expect(result.current.status).toBe('granted');
      });

      expect(mockWatchHeadingAsync).toHaveBeenCalled();
    });
  });
});

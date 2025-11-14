import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { PermissionModal } from '../PermissionModal';
import { PermissionState } from '../StatusCard';
import * as Location from 'expo-location';
import { DeviceMotion } from 'expo-sensors';
import { Linking } from 'react-native';

// Mock implementations
jest.mock('expo-location');
jest.mock('expo-sensors');
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  openURL: jest.fn(),
  openSettings: jest.fn(),
}));

describe('PermissionModal - ユーザー操作フロー', () => {
  const mockOnRequestLocation = jest.fn();
  const mockOnOpenLocationSettings = jest.fn();
  const mockOnRequestHeading = jest.fn();
  const mockOnOpenHeadingSettings = jest.fn();
  const mockOnOpenGuide = jest.fn();

  const defaultProps = {
    visible: true,
    locationStatus: 'prompt' as PermissionState,
    headingStatus: 'prompt' as PermissionState,
    locationChecking: false,
    headingChecking: false,
    onRequestLocation: mockOnRequestLocation,
    onOpenLocationSettings: mockOnOpenLocationSettings,
    onRequestHeading: mockOnRequestHeading,
    onOpenHeadingSettings: mockOnOpenHeadingSettings,
    onOpenGuide: mockOnOpenGuide,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 操作フロー1: 初回起動から全許可まで
  describe('操作フロー1: 初回起動から全許可まで', () => {
    it('should allow user to grant both permissions sequentially', async () => {
      const mockRequestLocation = jest.fn().mockResolvedValue(undefined);
      const mockRequestHeading = jest.fn().mockResolvedValue(undefined);

      render(
        <PermissionModal
          {...defaultProps}
          onRequestLocation={mockRequestLocation}
          onRequestHeading={mockRequestHeading}
        />
      );

      // Step 1: 両方prompt状態で表示
      expect(screen.getByText('権限が必要です')).toBeTruthy();
      const permissionButtons = screen.getAllByText('許可');
      expect(permissionButtons.length).toBeGreaterThanOrEqual(2);

      // Step 2: 位置情報の許可ボタンをタップ
      fireEvent.press(permissionButtons[0]);
      await waitFor(() => {
        expect(mockRequestLocation).toHaveBeenCalled();
      });

      // Step 3: 方位センサーの許可ボタンをタップ
      if (permissionButtons.length > 1) {
        fireEvent.press(permissionButtons[1]);
        await waitFor(() => {
          expect(mockRequestHeading).toHaveBeenCalled();
        });
      }
    });
  });

  // 操作フロー2: 初回拒否→設定画面から許可
  describe('操作フロー2: 初回拒否→設定画面から許可', () => {
    it('should open settings when permission is denied', async () => {
      const mockOpenSettings = jest.fn().mockResolvedValue(undefined);

      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
          headingStatus="prompt"
          onOpenLocationSettings={mockOpenSettings}
        />
      );

      // denied状態では「設定を開く」ボタンが表示される
      const settingsButton = screen.getByText('設定を開く');
      expect(settingsButton).toBeTruthy();

      // 「設定を開く」ボタンをタップ
      fireEvent.press(settingsButton);
      await waitFor(() => {
        expect(mockOpenSettings).toHaveBeenCalled();
      });
    });

    it('should allow opening heading settings when heading is denied', async () => {
      const mockOpenHeadingSettings = jest.fn().mockResolvedValue(undefined);

      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          headingStatus="denied"
          onOpenHeadingSettings={mockOpenHeadingSettings}
        />
      );

      const settingsButtons = screen.getAllByText('設定を開く');
      expect(settingsButtons.length).toBeGreaterThanOrEqual(1);

      fireEvent.press(settingsButtons[settingsButtons.length - 1]);
      await waitFor(() => {
        expect(mockOpenHeadingSettings).toHaveBeenCalled();
      });
    });
  });

  // 操作フロー3: ガイドモーダル表示
  describe('操作フロー3: ガイドモーダル表示', () => {
    it('should open guide modal when guide link is pressed', async () => {
      render(<PermissionModal {...defaultProps} />);

      const guideLink = screen.getByText('権限ガイドを表示');
      expect(guideLink).toBeTruthy();

      fireEvent.press(guideLink);
      await waitFor(() => {
        expect(mockOnOpenGuide).toHaveBeenCalled();
      });
    });
  });
});

describe('PermissionModal - エッジケース', () => {
  const mockOnRequestLocation = jest.fn();
  const mockOnOpenLocationSettings = jest.fn();
  const mockOnRequestHeading = jest.fn();
  const mockOnOpenHeadingSettings = jest.fn();
  const mockOnOpenGuide = jest.fn();

  const defaultProps = {
    visible: true,
    locationStatus: 'prompt' as PermissionState,
    headingStatus: 'prompt' as PermissionState,
    locationChecking: false,
    headingChecking: false,
    onRequestLocation: mockOnRequestLocation,
    onOpenLocationSettings: mockOnOpenLocationSettings,
    onRequestHeading: mockOnRequestHeading,
    onOpenHeadingSettings: mockOnOpenHeadingSettings,
    onOpenGuide: mockOnOpenGuide,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // エッジケース1: チェック中に状態変更
  describe('エッジケース1: チェック中状態', () => {
    it('should not show permission button when checking', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          locationChecking={true}
        />
      );

      // チェック中は「許可」ボタンが表示されない
      const permissionButtons = screen.queryAllByText('許可');
      expect(permissionButtons.length).toBeLessThan(2);
    });

    it('should handle state change from checking to prompt', () => {
      const { rerender } = render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          locationChecking={true}
        />
      );

      // チェック中はボタンが表示されない
      expect(screen.queryByText('許可')).toBeFalsy();

      // チェック完了後、ボタンが表示される
      rerender(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          locationChecking={false}
        />
      );

      expect(screen.getByText('許可')).toBeTruthy();
    });
  });

  // エッジケース2: ボタンの表示パターン
  describe('エッジケース2: ボタン表示パターン', () => {
    it('should show both permission and settings button when prompt and denied', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          headingStatus="denied"
        />
      );

      // 位置情報は「許可」ボタン
      expect(screen.getByText('許可')).toBeTruthy();
      // 方位センサーは「設定を開く」ボタン
      expect(screen.getByText('設定を開く')).toBeTruthy();
    });

    it('should show only settings button when both are denied', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
          headingStatus="denied"
        />
      );

      expect(screen.queryByText('許可')).toBeFalsy();
      const settingsButtons = screen.getAllByText('設定を開く');
      expect(settingsButtons.length).toBeGreaterThanOrEqual(2);
    });
  });
});



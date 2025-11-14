import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PermissionModal } from '../PermissionModal';
import { PermissionState } from '../StatusCard';

describe('PermissionModal', () => {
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

  describe('基本状態パターン', () => {
    // パターン1: 両方未取得（prompt/prompt）
    it('should display modal with both permission buttons when both are prompt', () => {
      render(<PermissionModal {...defaultProps} />);

      expect(screen.getByText('権限が必要です')).toBeTruthy();
      expect(screen.getByText('許可')).toBeTruthy();
      
      const permissionButtons = screen.getAllByText('許可');
      expect(permissionButtons.length).toBeGreaterThanOrEqual(2);
    });

    // パターン2: 位置情報のみ許可済み（granted/prompt）
    it('should display modal with location granted and heading prompt', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="granted"
          headingStatus="prompt"
        />
      );

      expect(screen.getByText('許可済み')).toBeTruthy();
      expect(screen.getByText('許可')).toBeTruthy();
      expect(screen.queryByText('設定を開く')).toBeFalsy();
    });

    // パターン3: 方位センサーのみ許可済み（prompt/granted）
    it('should display modal with location prompt and heading granted', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          headingStatus="granted"
        />
      );

      expect(screen.getByText('許可済み')).toBeTruthy();
      expect(screen.getByText('許可')).toBeTruthy();
    });

    // パターン5: 位置情報拒否、方位センサー未取得（denied/prompt）
    it('should display settings button for denied location and permission button for prompt heading', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
          headingStatus="prompt"
        />
      );

      const settingsButtons = screen.getAllByText('設定を開く');
      expect(settingsButtons.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('許可')).toBeTruthy();
    });

    // パターン6: 位置情報未取得、方位センサー拒否（prompt/denied）
    it('should display permission button for prompt location and settings button for denied heading', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          headingStatus="denied"
        />
      );

      expect(screen.getByText('許可')).toBeTruthy();
      const settingsButtons = screen.getAllByText('設定を開く');
      expect(settingsButtons.length).toBeGreaterThanOrEqual(1);
    });

    // パターン7: 位置情報拒否、方位センサー許可済み（denied/granted）
    it('should display settings button for denied location and granted status for heading', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
          headingStatus="granted"
        />
      );

      expect(screen.getByText('設定を開く')).toBeTruthy();
      expect(screen.getByText('許可済み')).toBeTruthy();
    });

    // パターン8: 位置情報許可済み、方位センサー拒否（granted/denied）
    it('should display granted status for location and settings button for denied heading', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="granted"
          headingStatus="denied"
        />
      );

      expect(screen.getByText('許可済み')).toBeTruthy();
      expect(screen.getByText('設定を開く')).toBeTruthy();
    });

    // パターン9: 両方拒否（denied/denied）
    it('should display settings buttons for both denied permissions', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
          headingStatus="denied"
        />
      );

      const settingsButtons = screen.getAllByText('設定を開く');
      expect(settingsButtons.length).toBeGreaterThanOrEqual(2);
      expect(screen.queryByText('許可')).toBeFalsy();
    });
  });

  describe('チェック中状態', () => {
    it('should not display permission button when locationChecking is true', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          locationChecking={true}
        />
      );

      const permissionButtons = screen.queryAllByText('許可');
      // チェック中は「許可」ボタンが表示されない
      expect(permissionButtons.length).toBeLessThan(2);
    });

    it('should not display permission button when headingChecking is true', () => {
      render(
        <PermissionModal
          {...defaultProps}
          headingStatus="prompt"
          headingChecking={true}
        />
      );

      const permissionButtons = screen.queryAllByText('許可');
      // チェック中は「許可」ボタンが表示されない
      expect(permissionButtons.length).toBeLessThan(2);
    });

    it('should not display permission buttons when both are checking', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
          headingStatus="prompt"
          locationChecking={true}
          headingChecking={true}
        />
      );

      expect(screen.queryByText('許可')).toBeFalsy();
    });
  });

  describe('ユーザー操作', () => {
    it('should call onRequestLocation when permission button is pressed', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="prompt"
        />
      );

      const permissionButtons = screen.getAllByText('許可');
      fireEvent.press(permissionButtons[0]);
      
      expect(mockOnRequestLocation).toHaveBeenCalled();
    });

    it('should call onRequestHeading when heading permission button is pressed', () => {
      render(
        <PermissionModal
          {...defaultProps}
          headingStatus="prompt"
        />
      );

      const permissionButtons = screen.getAllByText('許可');
      if (permissionButtons.length > 1) {
        fireEvent.press(permissionButtons[1]);
      } else {
        fireEvent.press(permissionButtons[0]);
      }
      
      expect(mockOnRequestHeading).toHaveBeenCalled();
    });

    it('should call onOpenLocationSettings when settings button is pressed for denied location', () => {
      render(
        <PermissionModal
          {...defaultProps}
          locationStatus="denied"
        />
      );

      const settingsButtons = screen.getAllByText('設定を開く');
      fireEvent.press(settingsButtons[0]);
      
      expect(mockOnOpenLocationSettings).toHaveBeenCalled();
    });

    it('should call onOpenHeadingSettings when settings button is pressed for denied heading', () => {
      render(
        <PermissionModal
          {...defaultProps}
          headingStatus="denied"
        />
      );

      const settingsButtons = screen.getAllByText('設定を開く');
      fireEvent.press(settingsButtons[settingsButtons.length - 1]);
      
      expect(mockOnOpenHeadingSettings).toHaveBeenCalled();
    });

    it('should call onOpenGuide when guide link is pressed', () => {
      render(<PermissionModal {...defaultProps} />);

      const guideLink = screen.getByText('権限ガイドを表示');
      fireEvent.press(guideLink);
      
      expect(mockOnOpenGuide).toHaveBeenCalled();
    });
  });

  describe('モーダル表示制御', () => {
    it('should not render when visible is false', () => {
      render(<PermissionModal {...defaultProps} visible={false} />);

      expect(screen.queryByText('権限が必要です')).toBeFalsy();
    });
  });
});


